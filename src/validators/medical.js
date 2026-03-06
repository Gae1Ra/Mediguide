import { z } from 'zod';

const toNumber = z.union([z.number(), z.string()]).transform(val => Number(val));

export const medicalSchema = z.object({
  userId:                   toNumber,
  glucose:                  toNumber,
  oxygenBlood:              toNumber,
  bloodPressureSystolic:    toNumber,
  bloodPressureDiastolic:   toNumber,
  temperature:              toNumber,
  age:                      toNumber,
  height:                   toNumber,
  weight:                   toNumber,
  respiratoryRate:          toNumber,
  bloodType:                z.enum(['A+','A-','B+','B-','AB+','AB-','O+','O-']),
  heartRate:                toNumber,
});