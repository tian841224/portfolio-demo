import { createContext } from 'react'
import type { Reception } from './reservations'

// The store office is shared by every POS. Clock and seating controls only belong to SUMI.
export const ReceptionContext = createContext<Reception | null>(null)
