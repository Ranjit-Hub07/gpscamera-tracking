import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { query } from "@/app/lib/db";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        
        console.log(`[AUTH] Attempting login for: ${credentials.email}`);
        const result = await query("SELECT * FROM users WHERE LOWER(email) = LOWER($1)", [credentials.email]);
        const user = result.rows[0];

        if (user && user.password_hash) {
          const isValid = await bcrypt.compare(credentials.password, user.password_hash);
          console.log(`[AUTH] User found. Password valid: ${isValid}. Role: ${user.role}`);
          if (isValid) {
            return { id: user.id, name: user.name, email: user.email, role: user.role };
          }
        } else {
          console.log(`[AUTH] User not found or has no password hash.`);
        }
        return null;
      }
    })
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account.provider === "google") {
        try {
          const { email, name, image } = user;
          const result = await query("SELECT * FROM users WHERE email = $1", [email]);

          if (result.rows.length === 0) {
            await query(
              "INSERT INTO users (name, email, image_url, role) VALUES ($1, $2, $3, 'user')",
              [name, email, image]
            );
          }
          return true;
        } catch (error) {
          console.error("Error in signIn callback:", error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      try {
        const userEmail = session.user.email || token.email;
        const result = await query(
          `SELECT u.id, u.email, u.role, u.department, u.phone, u.image_url, 
                  COALESCE(s.latitude, u.work_site_lat) as work_site_lat, 
                  COALESCE(s.longitude, u.work_site_lng) as work_site_lng,
                  COALESCE(s.radius_meters, 100) as geofence_radius,
                  u.site_id,
                  s.name as site_name,
                  s.address as site_address
           FROM users u 
           LEFT JOIN sites s ON u.site_id = s.id 
           WHERE LOWER(u.email) = LOWER($1)`, 
          [userEmail]
        );
        
        if (result.rows.length > 0) {
          const u = result.rows[0];
          session.user.id = u.id;
          session.user.role = u.role;
          session.user.department = u.department;
          session.user.phone = u.phone;
          session.user.image_url = u.image_url;
          session.user.work_site_lat = u.work_site_lat;
          session.user.work_site_lng = u.work_site_lng;
          session.user.geofence_radius = u.geofence_radius;
          session.user.site_id = u.site_id;
          session.user.site_name = u.site_name;
          session.user.site_address = u.site_address;
        }
      } catch (error) {
        console.error("[AUTH] Session callback error:", error);
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      else if (new URL(url).origin === baseUrl) return url;
      return `${baseUrl}/dashboard`;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

