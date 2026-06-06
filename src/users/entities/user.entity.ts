export class User {
  // Step 7: user data shape (id is incremental).
  id: number;
  firstName: string;
  lastName: string;
  age: number;
  password: string;
  // Email is stored normalized to keep it unique.
  email: string;
  courses: number[];
  imageName?: string;
}
