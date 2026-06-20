import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        // Cek kecocokan dengan .env
        if (
          credentials?.username === process.env.ADMIN_USERNAME &&
          credentials?.password === process.env.ADMIN_PASSWORD
        ) {
          // Return object user kalau sukses
          return { id: "1", name: "Admin Marcomm", role: "MARCOMM" };
        }
        // Return null kalau gagal
        return null;
      }
    })
  ],
  pages: {
    signIn: '/login', // Arahkan NextAuth ke halaman UI custom kita
  },
  session: {
    strategy: "jwt", // Gunakan JSON Web Token untuk session
  },
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };