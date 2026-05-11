
export type Child = {
  key: string;
  name: string;
  status: string;
  photoUrl: string;
  address: string;
  location?: {
    lat: number;
    lng: number;
  };
};

export const mockedData: Child[] = [
  {
    key: "1",
    name: "Felipe Retamal",
    status: "pending",
    photoUrl: `https://randomuser.me/api/portraits/men/${Math.floor(Math.random() * 10)}.jpg`,
    address: "Av. Apoquindo 1234, Las Condes, Santiago",
    location: { lat: -33.4146, lng: -70.5986 },
  },
  {
    key: "2",
    name: "Maria Perez",
    status: "pending",
    photoUrl: `https://randomuser.me/api/portraits/women/${Math.floor(Math.random() * 10)}.jpg`,
    address: "Calle San Diego 567, Santiago Centro, Santiago",
    location: { lat: -33.4577, lng: -70.6465 },
  },
  {
    key: "3",
    name: "Juan Gonzalez",
    status: "pending",
    photoUrl: `https://randomuser.me/api/portraits/men/${Math.floor(Math.random() * 10)}.jpg`,
    address: "Av. Providencia 890, Providencia, Santiago",
    location: { lat: -33.4263, lng: -70.6157 },
  },
  {
    key: "4",
    name: "Ana Martinez",
    status: "pending",
    photoUrl: `https://randomuser.me/api/portraits/women/${Math.floor(Math.random() * 10)}.jpg`,
    address: "Av. Macul 2001, Ñuñoa, Santiago",
    location: { lat: -33.4780, lng: -70.6046 },
  },
  {
    key: "5",
    name: "Carlos Lopez",
    status: "pending",
    photoUrl: `https://randomuser.me/api/portraits/men/${Math.floor(Math.random() * 10)}.jpg`,
    address: "Calle Irarrazaval 3456, Ñuñoa, Santiago",
    location: { lat: -33.4562, lng: -70.6092 },
  },
  {
    key: "6",
    name: "Laura Fernandez",
    status: "pending",
    photoUrl: `https://randomuser.me/api/portraits/women/${Math.floor(Math.random() * 10)}.jpg`,
    address: "Av. Vitacura 4321, Vitacura, Santiago",
    location: { lat: -33.3975, lng: -70.5989 },
  },
];
