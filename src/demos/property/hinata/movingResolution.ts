// Width ceilings apply only to in-motion frames. A sample starts when a
// redraw begins and ends at the immediately following animation frame.
// Time between separate pointer events is never a rendering cost.
const limits = [Infinity, 760, 580, 460, 360]
export class MovingResolution {
  private level: number
  private readonly initial: number
  private slow = 0
  private quick = 0
  private boundary = 0
  constructor(software: boolean) {
    this.initial = software ? 3 : 0
    this.level = this.initial
  }

  begin(stamp: number) {
    // All callbacks for a display frame have the same timestamp. A gap
    // means no continuously rendered frames connect these two inputs.
    if (stamp !== this.boundary) {
      this.slow = 0
      this.quick = 0
      if (this.level > this.initial) {
        this.level = stamp - this.boundary > 170 ? this.initial : this.level - 1
      }
    }
    return limits[this.level]
  }

  complete(stamp: number, next: number) {
    this.boundary = next
    const ms = next - stamp
    // A long interruption (e.g. an inactive tab) is not a missed GPU budget.
    this.slow = ms > 43 && ms < 1500 ? this.slow + 1 : 0
    this.quick = ms > 0 && ms <= 25 ? this.quick + 1 : 0
    if (this.slow >= 3) {
      this.level = Math.min(this.level + (ms > 85 ? 2 : 1), limits.length - 1)
      this.slow = 0
    }
    if (this.quick >= 12) {
      this.level = Math.max(0, this.level - 1)
      this.quick = 0
    }
  }
}
