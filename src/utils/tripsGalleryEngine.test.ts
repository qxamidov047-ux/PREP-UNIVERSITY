import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_GALLERY_MEDIA } from './showcaseEngine';
import {
  INITIAL_TRIPS,
  filterTrips,
  mergeGalleryWithSyncedTrips,
  resolveTripDirection,
  syncTripsToGalleryMedia,
  validateTripPhotoSize,
} from './tripsGalleryEngine';

test('syncTripsToGalleryMedia produces deterministic Gallery items without duplicates and reflects removals', () => {
  const synced1 = syncTripsToGalleryMedia(INITIAL_TRIPS);
  assert.equal(synced1.length, 5);
  assert.ok(synced1.every((item) => item.category === 'events' && item.fromTripTitle));

  const mergedOnce = mergeGalleryWithSyncedTrips(INITIAL_GALLERY_MEDIA, synced1);
  const mergedTwice = mergeGalleryWithSyncedTrips(mergedOnce, synced1);
  assert.equal(mergedOnce.length, INITIAL_GALLERY_MEDIA.length + synced1.length);
  assert.equal(mergedTwice.length, mergedOnce.length);

  // Removing a photo removes it cleanly from synced Gallery output
  const updatedTrips = INITIAL_TRIPS.map((t) =>
    t.id === 'trip-samarkand' ? { ...t, photos: t.photos.slice(0, 1) } : t,
  );
  const syncedAfterDelete = syncTripsToGalleryMedia(updatedTrips);
  assert.equal(syncedAfterDelete.length, 4);
});

test('filterTrips handles language RTL, status, and validateTripPhotoSize enforces 750KB limit', () => {
  const arabicTrip = filterTrips(INITIAL_TRIPS, {
    status: 'all',
    category: 'ALL',
    language: 'SA',
    query: '',
  });
  assert.equal(arabicTrip.length, 1);
  assert.equal(resolveTripDirection(arabicTrip[0]), 'rtl');

  assert.equal(validateTripPhotoSize(500_000), true);
  assert.equal(validateTripPhotoSize(900_000), false);
});
