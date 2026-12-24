// Offline-only renderer. Geometry is in the coordinate space of the A plan.
// Lighting for B uses the same world axes before Three.js mirrors the scene.
#include <algorithm>
#include <cmath>
#include <cstdlib>
#include <embree4/rtcore.h>
#include <fstream>
#include <iostream>
#include <omp.h>
#include <vector>
using namespace std;
struct V {
  float x = 0, y = 0, z = 0;
  V operator+(V v) const { return {x + v.x, y + v.y, z + v.z}; }
  V operator-(V v) const { return {x - v.x, y - v.y, z - v.z}; }
  V operator*(V v) const { return {x * v.x, y * v.y, z * v.z}; }
  V operator*(float a) const { return {x * a, y * a, z * a}; }
  float dot(V v) const { return x * v.x + y * v.y + z * v.z; }
  V cross(V v) const { return {y * v.z - z * v.y, z * v.x - x * v.z, x * v.y - y * v.x}; }
  float len() const { return sqrtf(dot(*this)); }
  V unit() const { return *this * (1 / max(.000001f, len())); }
};
struct Vertex {
  V p, n;
  float u, v;
  V color;
};
struct Sample {
  V p, n, c;
  int count = 0;
};
constexpr int W = 2048, N = W * W;
vector<Vertex> geo;
vector<Sample> tex(N);
vector<int> used;
RTCScene scene;
bool east;
// Rasterize the second UV channel into world-space sample points. This is
// deliberately separate from the UVs used for wood, linen and stone.
void init(string src) {
  ifstream file(src + ".bin", ios::ate | ios::binary);
  if (!file || file.tellg() <= 0) {
    cerr << "Missing mesh for " << src << endl;
    exit(1);
  }
  geo.resize(file.tellg() / sizeof(Vertex));
  file.seekg(0);
  file.read((char *)geo.data(), geo.size() * sizeof(Vertex));
  file.close();
  RTCDevice device = rtcNewDevice("threads=3");
  scene = rtcNewScene(device);
  RTCGeometry mesh = rtcNewGeometry(device, RTC_GEOMETRY_TYPE_TRIANGLE);
  rtcSetSharedGeometryBuffer(mesh, RTC_BUFFER_TYPE_VERTEX, 0, RTC_FORMAT_FLOAT3, geo.data(), 0,
                             sizeof(Vertex), geo.size());
  unsigned *idx = (unsigned *)rtcSetNewGeometryBuffer(mesh, RTC_BUFFER_TYPE_INDEX, 0, RTC_FORMAT_UINT3,
                                                      3 * sizeof(unsigned), geo.size() / 3);
  for (unsigned i = 0; i < geo.size(); i++)
    idx[i] = i;
  rtcCommitGeometry(mesh);
  rtcAttachGeometry(scene, mesh);
  rtcReleaseGeometry(mesh);
  rtcCommitScene(scene);
  for (int i = 0; i < (int)geo.size(); i += 3) {
    auto a = geo[i], b = geo[i + 1], c = geo[i + 2];
    V e = b.p - a.p, f = c.p - a.p;
    if (e.cross(f).len() < 1e-6)
      continue;
    float u1 = b.u - a.u, v1 = b.v - a.v, u2 = c.u - a.u, v2 = c.v - a.v;
    float det = u1 * v2 - u2 * v1;
    if (abs(det) < 1e-9)
      continue;
    int x0 = floor(min({a.u, b.u, c.u})), x1 = ceil(max({a.u, b.u, c.u})),
        y0 = floor(min({a.v, b.v, c.v})), y1 = ceil(max({a.v, b.v, c.v}));
    if (x0 < 0 || x1 >= W || y0 < 0 || y1 >= W) {
      cerr << "atlas too large: " << y1 << endl;
      exit(2);
    }
    for (int y = y0; y <= y1; y++)
      for (int x = x0; x <= x1; x++) {
        float u = ((x - a.u) * v2 - (y - a.v) * u2) / det;
        float v = ((y - a.v) * u1 - (x - a.u) * v1) / det;
        if (u < -.0001f || v < -.0001f || u + v > 1.0001f)
          continue;
        Sample &s = tex[y * W + x];
        s.n = (a.n * (1 - u - v) + b.n * u + c.n * v).unit();
        s.p = a.p + e * u + f * v + s.n * .024f;
        // Prevent samples in a hidden wall return from seeing the sky above
        // an adjacent plane and pulling that light into the visible edge.
        if (abs(s.n.x) < .03f && s.p.x > 45 && s.p.x < 354)
          s.p.x = clamp(s.p.x, 47.03f, 351.97f);
        if (abs(s.n.z) < .03f && s.p.z > 28 && s.p.z < 240)
          s.p.z = clamp(s.p.z, 30.03f, 237.97f);
        if (abs(s.n.y) < .03f && s.p.y >= 0)
          s.p.y = clamp(s.p.y, .04f, (east ? 94.f : 85.f) - .2f);
        s.c = a.color;
        s.count = 1;
      }
  }
  for (int i = 0; i < N; i++)
    if (tex[i].count)
      used.push_back(i);
  cerr << src << " " << used.size() << " texels" << endl;
}
RTCRay ray(V p, V d, float t = 1600) {
  RTCRay r = {};
  r.org_x = p.x;
  r.org_y = p.y;
  r.org_z = p.z;
  r.dir_x = d.x;
  r.dir_y = d.y;
  r.dir_z = d.z;
  r.mask = -1;
  r.tnear = .008f;
  r.tfar = t;
  return r;
}
bool clear(V p, V d, float t = 1600) {
  auto r = ray(p, d, t);
  rtcOccluded1(scene, &r);
  return r.tfar > 0;
}
int hit(V p, V d, float &dist) {
  RTCRayHit rh = {};
  rh.ray = ray(p, d);
  rh.hit.geomID = RTC_INVALID_GEOMETRY_ID;
  rtcIntersect1(scene, &rh);
  dist = rh.ray.tfar;
  if (rh.hit.geomID == RTC_INVALID_GEOMETRY_ID)
    return -1;
  auto a = geo.data() + rh.hit.primID * 3;
  float u = rh.hit.u, v = rh.hit.v, w = 1 - u - v;
  int x = int(w * a[0].u + u * a[1].u + v * a[2].u + .5),
      y = int(w * a[0].v + u * a[1].v + v * a[2].v + .5);
  return y * W + x;
}
struct RNG {
  unsigned s;
  float rand() {
    s ^= s << 13;
    s ^= s >> 17;
    s ^= s << 5;
    return (s >> 8) / 16777216.f;
  }
  V offset() { return {rand() - .5f, rand() - .5f, rand() - .5f}; }
};
struct Lamp {
  V p;
  float strength, r;
  V col;
};
// Soft visibility for the angled sun and each finite emitter.
void source(vector<V> &light, int samples) {
  V sun = (east ? V{-.51, .92, -1} : V{-.61, .57, -1}).unit();
  const V warm{1, .66, .37}, soft{1, .84, .68};
  const Lamp lamps[] = {{{85, 52, 43}, 423, 9, warm},
                        {{119, 57, 166}, 579, 9, warm},
                        {{344, 25, 39}, 211, 5, warm},
                        {{338, 69, 49}, 128, 8, soft},
                        {{338, 69, 75}, 175, 8, soft},
                        {{338, 69, 101}, 128, 8, soft},
                        {{347, 41, 55}, 56, 5, warm},
                        {{347, 41, 75}, 56, 5, warm},
                        {{347, 41, 95}, 56, 5, warm},
                        {{253, 77, 59}, 262, 5, soft},
                        {{251, 77, 96}, 224, 5, soft},
                        {{225, 74, 140}, 391, 4, soft},
                        {{289, 74, 140}, 356, 4, soft},
                        {{338, 74, 140}, 314, 4, warm},
                        {{167, 78, 212}, 365, 6, soft},
                        {{186, 49, 209}, 122, 5, warm},
                        {{185, 4, 209}, 89, 4, warm},
                        {{east ? 331.f : 307.f, 36, east ? 229.f : 169.f}, 145, 4, warm},
                        {{341, 42, 220}, east ? 0.f : 157.f, 6, warm},
                        {{207, 61, 175}, 400, 4, soft},
                        {{227, 77, 219}, 675, 5, soft},
                        {{92, 45, 224}, 128, 5, warm},
                        {{171, 80, 85}, 206, 3, soft},
                        {{75, 79, 203}, 161, 3, soft},
                        {{279, 79, 202}, east ? 352.f : 635.f, 5, soft},
                        {{318, 75, 183}, east ? 100.f : 367.f, 5, soft}};
#pragma omp parallel for schedule(dynamic, 256)
  for (int j = 0; j < (int)used.size(); j++) {
    int i = used[j];
    Sample s = tex[i];
    V p = s.p, n = s.n, v{};
    RNG rng{(unsigned)i + 82561};
    float cos = n.dot(sun);
    if (cos > 0) {
      int hits = 0;
      for (int k = 0; k < samples; k++)
        if (clear(p, sun + rng.offset() * .108f))
          hits++;
      v = (east ? V{2.18, 2.11, 2.02} : V{2.85, 2.32, 1.89}) * (cos * hits / samples);
    }
    for (auto l : lamps) {
      V d = l.p - p;
      float D = d.dot(d);
      if (n.dot(d) < 0 || D > l.strength * 31)
        continue;
      float visible = 0;
      for (int k = 0; k < samples; k++) {
        V target = d + rng.offset() * l.r;
        if (clear(p, target, .996f))
          visible += max(0.f, n.dot(target.unit()));
      }
      float gain = l.strength / (D + l.r * l.r * 1.4f);
      v = v + l.col * ((gain - .029f) * visible / samples);
    }
    light[i] = v;
  }
}
// Trace cosine-weighted hemispheres once, then reuse the surface-to-surface
// links to gather five diffuse bounces. Smooth each bounce only across
// nearby, similarly oriented surfaces to retain contact shadows.
void diffuse(vector<V> &illum, int samples) {
  vector<V> ambient(N), values(N), smoothed(N), direct = illum;
  vector<float> ao(N);
  vector<int> paths(used.size() * size_t(samples), -1);
#pragma omp parallel for schedule(dynamic, 256)
  for (int j = 0; j < (int)used.size(); j++) {
    int i = used[j];
    Sample s = tex[i];
    V n = s.n;
    V t = n.cross(abs(n.y) < .9 ? V{0, 1, 0} : V{0, 0, 1}).unit(), b = n.cross(t);
    RNG rng{unsigned(i) * 462337 + 335617};
    float offset = rng.rand(), near = 0;
    V ambientLight{};
    for (int k = 0; k < samples; k++) {
      float r = (k + rng.rand()) / samples,
            theta = 6.283185f * (k * .61803399f + offset + rng.rand() * .01f);
      V d = t * (sqrtf(r) * cosf(theta)) + b * (sqrtf(r) * sinf(theta)) + n * sqrtf(1 - r);
      float dist;
      int other = hit(s.p, d, dist);
      if (other < 0) {
        V sky = east ? V{2.58, 2.81, 3.16} : V{1.99, 2.01, 2.31};
        float openness = clamp((d.y + .48f) * 1.6f, .23f, 1.f);
        ambientLight = ambientLight + sky * openness;
      } else if (tex[other].count) {
        paths[j * samples + k] = other;
      }
      near += 1 / (1 + dist * dist * .17f);
    }
    ao[i] = 1 - .85f * near / samples;
    ambient[i] = ambientLight * (1.f / samples) + V{.046, .043, .04} * ao[i];
  }
  cerr << "rays traced" << endl;
  for (int pass = 0; pass < 5; pass++) {
#pragma omp parallel for schedule(static)
    for (int j = 0; j < (int)used.size(); j++) {
      int i = used[j];
      V v{};
      for (int k = 0; k < samples; k++) {
        int o = paths[j * samples + k];
        if (o >= 0)
          v = v + illum[o] * tex[o].c;
      }
      values[i] = (ambient[i] + v * (.89f / samples)) * ao[i];
    }
    for (int f = 0; f < 3; f++) {
#pragma omp parallel for schedule(static)
      for (int j = 0; j < (int)used.size(); j++) {
        int i = used[j];
        V n = tex[i].n, p = tex[i].p;
        V light = values[i] * 2;
        float weight = 2;
        int step = f ? 2 : 1;
        for (int y = -1; y <= 1; y++)
          for (int x = -1; x <= 1; x++) {
            int o = i + (x + y * W) * step;
            if ((!x && !y) || o < 0 || o >= N || !tex[o].count || tex[o].n.dot(n) < .68f)
              continue;
            V delta = tex[o].p - p;
            if (delta.dot(delta) > step * step * 8.f)
              continue;
            float a = ao[i] - ao[o], w = 1.f / (1 + 31 * a * a);
            if (x * y)
              w *= .69f;
            weight += w;
            light = light + values[o] * w;
          }
        smoothed[i] = light * (1.f / weight);
      }
      values.swap(smoothed);
    }
#pragma omp parallel for schedule(static)
    for (int j = 0; j < (int)used.size(); j++) {
      int i = used[j];
      illum[i] = direct[i] + values[i];
    }
  }
}
// Dilate tile edges for bilinear filtering. Use square-root encoding to
// retain detail in shadows and reserve headroom for direct sunlight.
void save(string name, vector<V> &light) {
  for (int pass = 1; pass <= 2; pass++) {
    for (int i = W + 1; i < N - W - 1; i++) {
      if (tex[i].count)
        continue;
      V v{};
      int count = 0;
      for (int d : {-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1}) {
        if (tex[i + d].count && tex[i + d].count <= pass) {
          v = v + light[i + d];
          count++;
        }
      }
      if (count) {
        light[i] = v * (1.f / count);
        tex[i].count = pass + 1;
      }
    }
  }
  ofstream file(name + ".ppm", ios::binary);
  file << "P6\n" << W << " " << W << "\n255\n";
  for (auto v : light)
    for (float channel : {v.x, v.y, v.z})
      file.put((unsigned char)roundf(sqrtf(clamp(channel / 6.f, 0.f, 1.f)) * 255));
}
int main(int argc, char **argv) {
  if (argc != 3 || atoi(argv[2]) < 1 || atoi(argv[2]) > 256) {
    cerr << "Usage: bake east|west 1..256" << endl;
    return 1;
  }
  string name = argv[1];
  east = name == "east";
  int samples = atoi(argv[2]);
  auto start = omp_get_wtime();
  init(name);
  vector<V> light(N);
  source(light, max(1, samples / 8));
  diffuse(light, samples);
  // Bilateral blur avoids stippled penumbrae around finite lamps. Reject
  // neighbours on different faces or at a sharp illumination boundary.
  vector<V> pass = light;
  for (int step = 1; step <= 2; step++) {
#pragma omp parallel for schedule(static)
    for (int j = 0; j < (int)used.size(); j++) {
      int i = used[j];
      V energy = light[i] * 2;
      float total = 2;
      for (int dx = -1; dx <= 1; dx++)
        for (int dy = -1; dy <= 1; dy++) {
          int k = i + step * (dx + dy * W);
          if ((dx == 0 && dy == 0) || k < 0 || k >= N || !tex[k].count || tex[i].n.dot(tex[k].n) < .88f)
            continue;
          V dp = tex[i].p - tex[k].p;
          if (dp.dot(dp) > step * step * 3.f)
            continue;
          V diff = light[i] - light[k];
          float w = 1.f / (1.f + diff.dot(diff) * 2.f);
          total += w;
          energy = energy + light[k] * w;
        }
      pass[i] = energy * (1.f / total);
    }
    light.swap(pass);
  }
  save(name, light);
  cerr << (omp_get_wtime() - start) << " seconds\n";
}
