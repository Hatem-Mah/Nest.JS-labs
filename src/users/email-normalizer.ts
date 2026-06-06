export class EmailNormalizer {
  normalize(email: string): string {
    return email.trim().toLowerCase();
  }
}
