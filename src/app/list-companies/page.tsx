"use client";

import { useEffect, useState } from "react";
import { Building2, LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

type Company = {
  id: string;
  name: string;
  vat_number: string;
  business_registration_number: string;
};

export default function ListCompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchCompanies() {
      try {
        const response = await fetch("https://carboninsight.win.tue.nl/api/companies/", {
          method: "GET",
          headers: {
            'Content-Type': "application/json",
            'Authorization': `Bearer ${localStorage.getItem("token")}`,
          }
        });

        if (!response.ok) throw new Error("Failed to fetch");

        const data = await response.json();
        setCompanies(data);
      } catch (error) {
        console.error("Error fetching companies:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchCompanies();
  }, []);

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
          List of companies
        </h1>
      </div>

      <Card className="p-4">
        {loading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : (
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="p-2 flex items-center gap-1 text-gray-700">
                  <Building2 className="w-4 h-4" />
                  Company
                </th>
                <th className="p-2 flex items-center gap-1 text-gray-700">
                  <LogIn className="w-4 h-4" />
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {companies.map((company) => (
                <tr key={company.id} className="border-b hover:bg-gray-50">
                  <td className="p-2">{company.name}</td>
                  <td className="p-2">
                    <Button
                      className="text-sm px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1"
                      onClick={() => router.push(`/profile`)}
                    >
                      <LogIn className="w-4 h-4" />
                      Enter
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}