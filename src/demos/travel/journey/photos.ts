import rail from './chiayi-00.webp'
import depot from './chiayi-01.webp'
import rice from './chiayi-02.webp'
import village from './chiayi-03.webp'
import alley from './chiayi-04.webp'
import park from './chiayi-05.webp'
import flan from './chiayi-06.webp'
import gallery from './chiayi-07.webp'
import museum from './chiayi-08.webp'
import bench from './chiayi-09.webp'
import tea from './chiayi-10.webp'
import corridor from './chiayi-11.webp'
import { variant, type Visit } from './itinerary'

const photos = [rail, depot, rice, village, alley, park, flan, gallery, museum, bench, tea, corridor]
export const photo = (v: Visit) => photos[variant(v)]
