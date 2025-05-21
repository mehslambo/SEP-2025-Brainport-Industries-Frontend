"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { useAuth } from "../../context/AuthContext";
import { Building2, BoxesIcon, BarChartIcon, FileTextIcon } from "lucide-react";
import { EmissionsTable } from "./EmissionsTable";

interface Mention {
    mention_class: MentionClass;
    message: string;
}

type MentionClass = "Information" | "Warning" | "Error";

export interface EmissionTrace {
  total: number;
  label: string;
  reference_impact_unit: "g" | "kg" | "t" | "ml" | "l" | "m3" | "m2" | "pc" | "kWh" | "Other";
  source: "Product" | "Transport" | "Material" | "UserEnergy" | "ProductionEnergy" | "Other";
  methodology: string;
  emissions_subtotal: { [key: string]: number };
  children: {
    emission_trace: EmissionTrace;
    quantity: number;
  }[];
  mentions: { mention_class: "Information" | "Warning" | "Error"; message: string }[];
}

interface Product {
    id: string;
    supplier: string;
    emission_total: number;
    name: string;
    description: string;
    manufacturer: string;
    sku: string;
    is_public: true;
    emission_trace?: EmissionTrace;
}

export default function EmissionsTreePage() {
    const router = useRouter();
    const { user, isAuthenticated } = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedCompany, setSelectedCompany] = useState<CompanyData | null>(null);
    const [emissions, setEmissions] = useState<EmissionTrace | null>(null);
    const productId = 4;

    // API URL from environment variables with fallback
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

    useEffect(() => {
        if (!isAuthenticated) {
            router.push("/login");
            return;
        }

        // Function to fetch emissions data
        const fetchEmissionsData = async () => {
            try {
                const token = localStorage.getItem("access_token");
                if (!token) {
                    router.push("/login");
                    return;
                }
                const companyId = localStorage.getItem("selected_company_id");

                const emissionTraceResponse = await fetch(
                    `${API_URL}/companies/${companyId}/products/${productId}/emission_traces/`,
                    {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!emissionTraceResponse.ok) throw new Error("Failed to fetch emission trace");

                const emissionData = await emissionTraceResponse.json();
                setEmissions(emissionData);
            } catch (err: unknown) {
                if (err instanceof Error) {
                    setError(err.message);
                } else {
                    setError("Something went wrong");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchEmissionsData();
    }, [API_URL, isAuthenticated, router]);

    if (loading) {
        return (
            <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-center">
                <p className="text-gray-500 dark:text-gray-400">Loading emissions tree...</p>
            </div>
        );
    }

    return (
        <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Card>
                <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Emissions Breakdown</h2>
                </div>

                {emissions && emissions.children.length > 0 ? (
                <EmissionsTable emissions={emissions} />
                ) : (
                <div className="text-center py-6">
                    <p className="text-gray-500 dark:text-gray-400 mb-4">No emission data found.</p>
                </div>
                )}
            </Card>

        </div>
    );
}
