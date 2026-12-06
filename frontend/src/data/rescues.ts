export type Shelter = {
  slug: string;
  name: string;
  location: string;
  mapQuery: string;
  lat: number;
  lng: number;
  description: string;
  about: string;
};

export type Rescue = {
  slug: string;
  name: string;
  type: 'Dog' | 'Cat';
  age: string;
  gender: 'Male' | 'Female';
  shelter: Shelter['slug'];
  personality: string;
  goodWith: string[];
  status: 'Available' | 'Pending' | 'Adopted' | 'Fostered';
  photos: string[];
};
