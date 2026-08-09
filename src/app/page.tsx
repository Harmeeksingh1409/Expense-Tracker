import { SignedIn, SignedOut, SignOutButton, SignInButton, UserButton } from "@clerk/nextjs";
import { Button } from "./..\\components\\ui\\button";
import Image from "next/image";

export default function Home() {
  return (
    <div className="m-10">
       <SignedOut >
        <SignInButton />
       </SignedOut>
      
      <SignedIn>
        <UserButton />
      </SignedIn>
      </div>
  );
}
