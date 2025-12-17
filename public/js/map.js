maptilersdk.config.apiKey = window.MAP_KEY;

const map = new maptilersdk.Map({
  container: 'map',
  style: maptilersdk.MapStyle.STREETS,
  center: window.LISTING_COORDS,
  zoom: 10,
});

new maptilersdk.Marker({ color: "red" })
  .setLngLat(window.LISTING_COORDS)
  .addTo(map);
