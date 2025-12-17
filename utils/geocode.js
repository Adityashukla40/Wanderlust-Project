const maptiler = require("@maptiler/client");
maptiler.config.apiKey = process.env.MAP_KEY;

module.exports.forwardGeocode = async function (query) {
    try {
        const response = await maptiler.geocoding.forward(query, {
            limit: 1
        });

        if (
            response &&
            response.features &&
            response.features.length > 0
        ) {
            return response.features[0].geometry; // { type: "Point", coordinates: [...] }
        }

        return null;
    } catch (err) {
        console.error("Geocoding Error:", err);
        return null;
    }
};
