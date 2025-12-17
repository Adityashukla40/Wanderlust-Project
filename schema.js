const Joi = require("joi");

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),
    description: Joi.string().allow(""),
    image: Joi.object({                      
      url: Joi.string().uri().allow(""),    
      filename: Joi.string().allow("")       
    }),
    price: Joi.number().min(0).optional(),
    location: Joi.string().required(),
    country: Joi.string().required(),
    geometry: Joi.object({
      type: Joi.string().valid("Point").optional(),
      coordinates: Joi.array()
        .items(Joi.number())
        .length(2)
        .optional()
    }).optional(),
    category: Joi.array()
  .items(Joi.string().valid(
    "Trending",
    "Rooms",
    "Iconic-Cities",
    "Mountains",
    "Castles",
    "Amazing-Pools",
    "Camping",
    "Farm",
    "Arctic",
    "Domes",
    "Tree-House",
    "All"
  ))
  .required()

  }).required()
});

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().required().min(1).max(5),
    comment: Joi.string().required()
  }).required()
})