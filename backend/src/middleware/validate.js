import { z } from 'zod';

// Validation middleware factory
export const validate = (schema) => {
  return async (req, res, next) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params
      });
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const details = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }));

        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid input data',
            details
          }
        });
      }
      next(error);
    }
  };
};

// Common validation schemas
export const schemas = {
  // Auth schemas
  register: z.object({
    body: z.object({
      name: z.string().min(1).max(100),
      phone: z.string().regex(/^\+?[1-9]\d{1,14}$/),
      email: z.string().email().optional(),
      password: z.string().min(6).optional(),
      role: z.enum(['donor', 'receiver', 'volunteer', 'admin']).optional(),
      language: z.enum(['en', 'hi', 'ta', 'te', 'bn', 'mr', 'gu']).optional(),
      orgId: z.string().optional()
    })
  }),

  login: z.object({
    body: z.object({
      emailOrPhone: z.string().min(1),
      password: z.string().min(1)
    })
  }),

  // Donation schemas
  createDonation: z.object({
    body: z.object({
      foodType: z.string().min(1).max(200),
      veg: z.boolean().optional(),
      quantityKg: z.number().min(0.1),
      servings: z.number().int().min(1).optional(),
      readyAt: z.string().datetime().optional(),
      expiresAt: z.string().datetime(),
      pickupAddress: z.string().min(1),
      geo: z.object({
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180)
      }),
      packaged: z.boolean().optional(),
      notes: z.string().max(500).optional()
    })
  }),

  // Organization schemas
  createOrg: z.object({
    body: z.object({
      name: z.string().min(1).max(200),
      address: z.string().min(1),
      geo: z.object({
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180)
      }),
      serviceAreaKm: z.number().min(1).max(100).optional(),
      capacityPerDay: z.number().int().min(1),
      foodTypes: z.array(z.enum(['veg', 'non-veg', 'vegan', 'any'])).optional(),
      contactPhone: z.string().regex(/^\+?[1-9]\d{1,14}$/),
      contactEmail: z.string().email().optional()
    })
  }),

  // Geo query
  geoQuery: z.object({
    query: z.object({
      lat: z.string().transform(Number),
      lng: z.string().transform(Number),
      radius: z.string().transform(Number).optional()
    })
  })
};
