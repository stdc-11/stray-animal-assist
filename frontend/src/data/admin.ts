import type { Rescue, Shelter } from './rescues';

export type AdoptionApplicationStatus = 'Submitted' | 'Approved' | 'Rejected';

export type AdoptionApplication = {
  id: string;
  createdAt: string;
  status: AdoptionApplicationStatus;
  animalSlug: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  birthDate: string;
  address: string;
  city: string;
  companion: string;
  homeType: string;
  ownership: string;
  landlordAllowsPets: string | null;
  adults: number;
  children: number;
  otherPets: string | null;
  livingArea: string;
  hoursAlone: number;
  experience: string;
  reason: string;
  referenceName: string;
  referencePhone: string;
  vetReference: string | null;
  homeVisitConsent: boolean;
  returnPolicyConsent: boolean;
  contactConsent: boolean;
  idPhoto: string | null;
  homePhotos: string[];
};

export type StrayReportStatus = 'New' | 'Approved' | 'Rejected';

export function formatAdminDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export type StrayReport = {
  id: string;
  createdAt: string;
  status: StrayReportStatus;
  animalType: string;
  animalCount: number;
  conditions: string[];
  urgency: string;
  details: string;
  locationText: string;
  latitude: number | null;
  longitude: number | null;
  stillThere: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  contactConsent: boolean;
  photos: string[];
};

export const seedShelters: Shelter[] = [
  {
    slug: 'talisay',
    name: 'Talisay Animal Shelter',
    location: 'Talisay, BTG',
    mapQuery: 'Talisay, Batangas, Philippines',
    lat: 14.0956,
    lng: 121.0103,
    description:
      'A calm, welcoming space for dogs and cats to rest, heal and meet their future families.',
    about:
      'Our Talisay shelter is where most rescues land first. Volunteers make sure every new arrival gets a quiet corner, regular meals and plenty of patience while they settle in.',
  },
  {
    slug: 'tanauan',
    name: 'Tanauan Animal Care Shelter',
    location: 'Tanauan, BTG',
    mapQuery: 'Tanauan, Batangas, Philippines',
    lat: 14.0863,
    lng: 121.1497,
    description: 'A community of foster homes giving shy animals the confidence to start over.',
    about:
      'The Tanauan team works closely with foster families, so shy animals can learn what a real home feels like before they meet their adopters.',
  },
];

export const seedRescues: Rescue[] = [
  {
    slug: 'bada-bing',
    name: 'Bada-bing',
    type: 'Cat',
    age: '2 months',
    gender: 'Male',
    shelter: 'talisay',
    personality: 'A curious little explorer who loves chasing string and napping in sunny spots.',
    goodWith: ['Other cats', 'Gentle children'],
    status: 'Available',
    photos: ['/api/photos/badabing.jpg'],
  },
  {
    slug: 'bada-boom',
    name: 'Bada-boom',
    type: 'Cat',
    age: '2 months',
    gender: 'Male',
    shelter: 'tanauan',
    personality: "Bada-bing's brother. Loud purrs, big appetite and always first to say hello.",
    goodWith: ['Other cats', 'Gentle children'],
    status: 'Available',
    photos: ['/api/photos/badaboom.jpg'],
  },
  {
    slug: 'bada-bap',
    name: 'Bada-bap',
    type: 'Cat',
    age: '2 years',
    gender: 'Female',
    shelter: 'talisay',
    personality:
      'Calm and independent. She likes a quiet home where she can choose when to cuddle.',
    goodWith: ['Adults'],
    status: 'Available',
    photos: ['/api/photos/badabap.jpg'],
  },
  {
    slug: 'milo',
    name: 'Milo',
    type: 'Dog',
    age: '4 years',
    gender: 'Male',
    shelter: 'tanauan',
    personality: 'A steady, friendly dog who enjoys slow walks and leaning against your legs.',
    goodWith: ['Children', 'Other dogs'],
    status: 'Available',
    photos: [],
  },
  {
    slug: 'luna',
    name: 'Luna',
    type: 'Cat',
    age: '1 year',
    gender: 'Female',
    shelter: 'talisay',
    personality:
      'Playful and chatty. Luna will follow you from room to room to see what you are up to.',
    goodWith: ['Other cats', 'Children'],
    status: 'Available',
    photos: [],
  },
  {
    slug: 'bantay',
    name: 'Bantay',
    type: 'Dog',
    age: '3 years',
    gender: 'Male',
    shelter: 'talisay',
    personality: 'Loyal and alert, with a soft spot for belly rubs once he gets to know you.',
    goodWith: ['Adults', 'Older children'],
    status: 'Available',
    photos: [],
  },
  {
    slug: 'chi-chi',
    name: 'Chi-chi',
    type: 'Dog',
    age: '6 months',
    gender: 'Female',
    shelter: 'tanauan',
    personality: 'A cheerful puppy learning basic manners and very motivated by treats.',
    goodWith: ['Children', 'Other dogs', 'Other cats'],
    status: 'Available',
    photos: [],
  },
  {
    slug: 'mochi',
    name: 'Mochi',
    type: 'Cat',
    age: '3 years',
    gender: 'Female',
    shelter: 'tanauan',
    personality: 'Sweet and affectionate. She loves curling up on soft blankets in the afternoon.',
    goodWith: ['Adults', 'Gentle children'],
    status: 'Available',
    photos: [],
  },
];

export const seedAdoptionApplications: AdoptionApplication[] = [
  {
    id: '72c45f43-f078-4bf8-bf0a-a8246c250144',
    createdAt: '2026-12-06T15:41:32.087Z',
    status: 'Submitted',
    animalSlug: 'bada-bing',
    firstName: 'Marco',
    lastName: 'Reyes',
    email: 'marco.reyes@example.com',
    phone: '0933 333 3333',
    birthDate: '1998-04-20',
    address: '14 Mabini St., Brgy. Poblacion',
    city: 'Talisay',
    companion: 'Cat',
    homeType: 'House',
    ownership: 'I own it',
    landlordAllowsPets: null,
    adults: 2,
    children: 0,
    otherPets: 'One 3-year-old vaccinated indoor cat',
    livingArea: 'Indoors',
    hoursAlone: 2,
    experience:
      "I have cared for cats since living at my parents' house and know how to introduce a kitten gradually.",
    reason: 'I want to give a rescued kitten a calm home and a companion for our resident cat.',
    referenceName: 'Elena Santos',
    referencePhone: '0917 444 8210',
    vetReference: 'Batangas Pet Care Clinic — 043 721 1900',
    homeVisitConsent: true,
    returnPolicyConsent: true,
    contactConsent: true,
    idPhoto: 'valid-id-marco.jpg',
    homePhotos: ['living-room.jpg', 'cat-corner.jpg'],
  },
  {
    id: 'a91c3e20-62b1-49a4-91aa-19ef418f2011',
    createdAt: '2026-12-08T09:15:00.000Z',
    status: 'Submitted',
    animalSlug: 'milo',
    firstName: 'Clarisse',
    lastName: 'Villanueva',
    email: 'clarisse.v@example.com',
    phone: '+63 918 220 9134',
    birthDate: '1993-09-12',
    address: '88 Laurel Ave., Brgy. Darasa',
    city: 'Tanauan',
    companion: 'Dog',
    homeType: 'House',
    ownership: 'I rent',
    landlordAllowsPets: 'Yes',
    adults: 2,
    children: 1,
    otherPets: null,
    livingArea: 'Indoors with yard access',
    hoursAlone: 3,
    experience:
      'Fostered senior aspins in college and handled daily walks, grooming, and vet checkups.',
    reason:
      'We work mostly from home and want a gentle, steady dog for morning walks with our family.',
    referenceName: 'Paolo Mendoza',
    referencePhone: '0922 819 3001',
    vetReference: null,
    homeVisitConsent: true,
    returnPolicyConsent: true,
    contactConsent: true,
    idPhoto: 'philsys-clarisse.jpg',
    homePhotos: ['fenced-yard.jpg', 'porch.jpg'],
  },
  {
    id: 'b504de88-1143-4e92-b0cd-7731a9f40199',
    createdAt: '2026-12-04T11:02:18.000Z',
    status: 'Approved',
    animalSlug: 'luna',
    firstName: 'Hannah',
    lastName: 'Diaz',
    email: 'hannah.diaz@example.com',
    phone: '0915 701 4455',
    birthDate: '1995-02-03',
    address: '220 Ayala Highway',
    city: 'Lipa',
    companion: 'Cat',
    homeType: 'Apartment or condo',
    ownership: 'I own it',
    landlordAllowsPets: null,
    adults: 1,
    children: 0,
    otherPets: null,
    livingArea: 'Indoors',
    hoursAlone: 4,
    experience:
      'Adopted two rescue cats previously; fully familiar with screened windows and litter routines.',
    reason:
      'Looking for an affectionate indoor cat who enjoys quiet evenings and interactive play.',
    referenceName: 'Bea Navarro',
    referencePhone: '0917 889 1200',
    vetReference: 'Lipa Vet Clinic',
    homeVisitConsent: true,
    returnPolicyConsent: true,
    contactConsent: true,
    idPhoto: 'license-hannah.jpg',
    homePhotos: ['screened-balcony.jpg'],
  },
];

export const seedStrayReports: StrayReport[] = [
  {
    id: '41286d26-324f-4288-bb7f-a008afa8f644',
    createdAt: '2026-12-05T14:45:16.738Z',
    status: 'New',
    animalType: 'Dog',
    animalCount: 1,
    conditions: ['Injured'],
    urgency: 'Emergency — needs help now',
    details: 'Medium brown aspin limping near the market entrance, seems hungry and exhausted.',
    locationText: 'Public market, Talisay',
    latitude: 14.0952,
    longitude: 121.0108,
    stillThere: 'Yes, still there',
    firstName: 'Ana',
    lastName: 'Cruz',
    email: 'ana.cruz@example.com',
    phone: '+63 912 345 6789',
    contactConsent: true,
    photos: [],
  },
  {
    id: '9e741c12-8a40-41df-9a0b-51c209f11a02',
    createdAt: '2026-12-09T06:30:00.000Z',
    status: 'New',
    animalType: 'Cat',
    animalCount: 3,
    conditions: ['Puppies or kittens', 'Sick or weak'],
    urgency: 'Soon — within a day or two',
    details:
      'Three small tabby kittens spotted in a cardboard box behind the bakery. Eyes look slightly crusty.',
    locationText: 'Corner of Rizal St. & Mabini St., Brgy. Poblacion, Tanauan',
    latitude: 14.0859,
    longitude: 121.1489,
    stillThere: 'Yes, still there',
    firstName: 'miguel',
    lastName: 'Torres',
    email: 'miguel.torres@example.com',
    phone: '0927 555 0198',
    contactConsent: true,
    photos: [],
  },
  {
    id: 'c882fa01-3d18-4b7f-a119-08d7231e4400',
    createdAt: '2026-12-03T18:10:00.000Z',
    status: 'Approved',
    animalType: 'Dog',
    animalCount: 1,
    conditions: ['Healthy but stray'],
    urgency: 'Not urgent',
    details: 'Friendly young dog wearing a faded blue collar waiting outside the parish gate.',
    locationText: 'San Guillermo Parish patio, Talisay',
    latitude: null,
    longitude: null,
    stillThere: 'Not sure',
    firstName: 'Liza',
    lastName: 'Ocampo',
    email: 'liza.ocampo@example.com',
    phone: '0919 600 2231',
    contactConsent: true,
    photos: [],
  },
];
