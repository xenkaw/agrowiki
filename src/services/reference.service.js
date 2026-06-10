const { query } = require('../db');

/**
 * Reference data service — provides dropdown lists for animal/field forms.
 * All data managed by admin via /admin/reference panel.
 */

async function getActiveSpecies() {
  return await query('SELECT id, name, slug, icon FROM animal_species WHERE is_active = 1 ORDER BY sort_order, name');
}

async function getActiveBreeds(speciesId = null) {
  if (speciesId) {
    return await query('SELECT id, species_id, name, productivity_type FROM animal_breeds WHERE is_active = 1 AND species_id = ? ORDER BY name', [speciesId]);
  }
  return await query('SELECT id, species_id, name, productivity_type FROM animal_breeds WHERE is_active = 1 ORDER BY species_id, name');
}

async function getActiveCropTypes() {
  return await query('SELECT id, name, slug, category, icon FROM crop_types WHERE is_active = 1 ORDER BY sort_order, name');
}

async function getActiveVarieties(cropTypeId = null) {
  if (cropTypeId) {
    return await query('SELECT id, crop_type_id, name FROM crop_varieties WHERE is_active = 1 AND crop_type_id = ? ORDER BY name', [cropTypeId]);
  }
  return await query('SELECT id, crop_type_id, name FROM crop_varieties WHERE is_active = 1 ORDER BY crop_type_id, name');
}

async function getActiveSoilTypes() {
  return await query('SELECT id, name, description FROM soil_types WHERE is_active = 1 ORDER BY name');
}

async function getActiveFeedItems() {
  return await query('SELECT id, title, feed_type, unit FROM feed_items WHERE is_active = 1 ORDER BY feed_type, title');
}

async function getActiveAgroInputs() {
  return await query('SELECT id, title, input_type, unit FROM agro_inputs WHERE is_active = 1 ORDER BY input_type, title');
}

async function getReferenceForAnimals() {
  const [species, breeds, feedItems] = await Promise.all([getActiveSpecies(), getActiveBreeds(), getActiveFeedItems()]);
  const breedsBySpecies = {};
  for (const b of breeds) {
    const sp = species.find(s => s.id === b.species_id);
    if (sp) {
      if (!breedsBySpecies[sp.name]) breedsBySpecies[sp.name] = [];
      breedsBySpecies[sp.name].push(b);
    }
  }
  return { species, breeds, breedsBySpecies, feedItems };
}

async function getReferenceForFields() {
  const [cropTypes, varieties, soilTypes, agroInputs] = await Promise.all([
    getActiveCropTypes(),
    getActiveVarieties(),
    getActiveSoilTypes(),
    getActiveAgroInputs()
  ]);
  const varietiesByCrop = {};
  for (const v of varieties) {
    const ct = cropTypes.find(c => c.id === v.crop_type_id);
    if (ct) {
      if (!varietiesByCrop[ct.name]) varietiesByCrop[ct.name] = [];
      varietiesByCrop[ct.name].push(v);
    }
  }
  return { cropTypes, varieties, varietiesByCrop, soilTypes, agroInputs };
}

module.exports = {
  getActiveSpecies,
  getActiveBreeds,
  getActiveCropTypes,
  getActiveVarieties,
  getActiveSoilTypes,
  getActiveFeedItems,
  getActiveAgroInputs,
  getReferenceForAnimals,
  getReferenceForFields
};
