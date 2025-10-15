import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function CreateWebsitePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-12">
      <div className="max-w-4xl w-full px-6">
        <div className="flex items-center mb-8">
          <Button asChild variant="outline">
            <Link href="/websites">Tillbaka</Link>
          </Button>
          <h1 className="text-4xl font-bold ml-4">Skapa en ny hemsida</h1>
        </div>
        <p className="mt-4">Här kommer det finnas ett formulär för att skapa en ny hemsida.</p>
      </div>
    </div>
  );
}
