'use client';

import { Amplify } from 'aws-amplify';
import { ReactNode } from 'react';
import outputs from "@/amplify_outputs.json";

// Configure Amplify in a client component
Amplify.configure(outputs);

export function AmplifyProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
