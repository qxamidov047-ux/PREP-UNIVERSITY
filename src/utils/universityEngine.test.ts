import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TOP_2000_UNIVERSITIES,
  calculateAdmissionChance,
  createDefaultDossier,
  extractCampusPhotoUrls,
  filterTopUniversities,
  getAvailableCountries,
  getUniversityAdmissionsProfile,
  parseYouTubeIdFromInput,
  type StudentProfile,
} from './universityEngine';

test('dataset contains exact top 2000 universities with preserved IDs', () => {
  assert.equal(TOP_2000_UNIVERSITIES.length, 2000);
  assert.equal(TOP_2000_UNIVERSITIES[0].r, 1);
  assert.equal(TOP_2000_UNIVERSITIES[1999].r, 2000);
  const oxford = TOP_2000_UNIVERSITIES.find((u) => u.id === 'uni-oxford');
  const mit = TOP_2000_UNIVERSITIES.find((u) => u.id === 'uni-mit');
  assert.ok(oxford, 'Oxford keeps uni-oxford id');
  assert.ok(mit, 'MIT keeps uni-mit id');
});

test('continent and country filters plus rank lookup work accurately', () => {
  const allCountries = getAvailableCountries('all', 'en');
  assert.ok(allCountries.length >= 90);
  assert.equal(allCountries[0].code, 'US');

  const korea = filterTopUniversities({
    query: '',
    continent: 'asia',
    countryCode: 'KR',
    rankBand: 'all',
    savedOnly: false,
    savedIds: [],
    locale: 'uz',
  });
  assert.ok(korea.length >= 20);
  assert.ok(korea.every((u) => u.cc === 'KR' && u.rg === 'asia'));

  const rankSix = filterTopUniversities({
    query: '#6',
    continent: 'all',
    countryCode: 'all',
    rankBand: 'all',
    savedOnly: false,
    savedIds: [],
    locale: 'uz',
  });
  assert.ok(rankSix.some((u) => u.r === 6));

  const top10Saved = filterTopUniversities({
    query: '',
    continent: 'all',
    countryCode: 'all',
    rankBand: 'top10',
    savedOnly: true,
    savedIds: ['uni-oxford'],
    locale: 'uz',
  });
  assert.equal(top10Saved.length, 1);
  assert.equal(top10Saved[0].id, 'uni-oxford');
});

test('admissions profile reflects rank tier and country scholarship system', () => {
  const mit = TOP_2000_UNIVERSITIES.find((u) => u.id === 'uni-mit')!;
  const kaist = TOP_2000_UNIVERSITIES.find((u) => u.id === 'uni-kaist')!;
  const mitReq = getUniversityAdmissionsProfile(mit);
  const kaistReq = getUniversityAdmissionsProfile(kaist);

  assert.equal(mitReq.ieltsMin, 7.5);
  assert.ok(mitReq.satMin >= 1500);
  assert.ok(mitReq.grantNames.some((g) => g.includes('CSS Profile')));
  assert.ok(kaistReq.grantNames.some((g) => g.includes('GKS')));
  assert.ok(mitReq.howToApplySteps.length >= 4);
});

test('personalized admission chance increases with stronger scores and achievements', () => {
  const stanford = TOP_2000_UNIVERSITIES.find((u) => u.id === 'uni-stanford')!;
  const midStudent: StudentProfile = {
    gpa: 3.4,
    ielts: 6.5,
    sat: 1250,
    hasSat: true,
    apCount: 1,
    achievements: [],
  };
  const strongStudent: StudentProfile = {
    gpa: 4.0,
    ielts: 8.5,
    sat: 1580,
    hasSat: true,
    apCount: 8,
    achievements: ['intl-olympiad', 'research-paper', 'startup-project'],
  };

  const midChance = calculateAdmissionChance(stanford, midStudent);
  const strongChance = calculateAdmissionChance(stanford, strongStudent);

  assert.ok(strongChance.percent > midChance.percent + 30);
  assert.ok(strongChance.percent <= 88);
  assert.ok(midChance.percent >= 3);
});

test('media extractors and youtube URL parser filter SVG crests and keep campus photos', () => {
  const urls = extractCampusPhotoUrls([
    {
      type: 'image',
      title: 'File:Harvard_University_coat_of_arms.svg',
      srcset: [{ src: '//upload.wikimedia.org/arms.svg' }],
    },
    {
      type: 'image',
      title: 'File:Harvard_Yard_Aerial.jpg',
      srcset: [{ src: '//upload.wikimedia.org/yard.jpg' }],
    },
  ]);
  assert.deepEqual(urls, ['https://upload.wikimedia.org/yard.jpg']);

  assert.equal(
    parseYouTubeIdFromInput('https://youtu.be/MKKulVKVh0A?si=abc123'),
    'MKKulVKVh0A',
  );
  assert.equal(
    parseYouTubeIdFromInput('https://www.youtube.com/watch?v=MiOFNzRuvUI'),
    'MiOFNzRuvUI',
  );
  assert.equal(parseYouTubeIdFromInput('not-a-valid-url'), null);

  const dossier = createDefaultDossier(TOP_2000_UNIVERSITIES[0], 'uz');
  assert.equal(dossier.checklist.length, 4);
});
