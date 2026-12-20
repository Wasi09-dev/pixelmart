// Browser auth client. No baseURL = same origin (localhost:3000),
// which is where your Next.js auth route (src/lib/auth.js) runs.
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
