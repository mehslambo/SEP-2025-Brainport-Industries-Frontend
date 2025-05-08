"use client";

import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";

interface AuthenticatedUser {
  company_id: number
  username: string 
  email: string 
  first_name: string 
  last_name: string 
}

export default function ManageUserPage() {
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
  
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("access_token");
    if (storedToken) {
      setToken(storedToken); 
    } else {
      router.push("/login");
    }
  }, []);

  const [users, setUsers] = useState<AuthenticatedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Returns an array of authenticated users.
  const getAuthenticatedUsers = async (): Promise<AuthenticatedUser[]> => {
    if (!token) {
      return []; // Avoid fetching if token is null
    }
    
    try {
      const response = await fetch(`${API_URL}/companies/3/list_users/`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data as AuthenticatedUser[];
    } catch (error: any) {
      setError(error.message);
      return [];
    }
  };

  useEffect(() => {
    if (token) {
      getAuthenticatedUsers()
        .then((data) => setUsers(data))
        .catch((err) => setError(err.message))
        .finally(() => setIsLoading(false));
    }
  }, [token]);

  const [isAddingUser, setIsAddingUser] = useState(false);
  const [isRemovingUser, setIsRemovingUser] = useState(false);

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

      {/* Modal Adding User */}
      {isAddingUser && (
        <div className="fixed inset-0 flex justify-center items-center bg-black/75 z-50">
          <Card className="">
            <div className="flex flex-col justify-center items-center gap-5">
              <div className="flex w-full">
                <Button className="invisible flex-none"> X </Button>
                <div className="grow flex justify-center items-center px-4 text-2xl font-bold"> Add User </div>
                <Button className="flex-none" onClick={() => setIsAddingUser(false)}> X </Button>
              </div>
              <div className="w-70"> Type the username of the user you want to authenticate for this company. </div>
              <input
                type="text"
                id="User to Authenticate"
                name="Username"
                placeholder="Enter a username"
                className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Button className="w-full" onClick={() => setIsAddingUser(false)}> Add User To Company </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Modal Removing User */}
      {isRemovingUser && (
        <div className="fixed inset-0 flex justify-center items-center bg-black/75 z-50">
          <Card className="">
            <div className="flex flex-col justify-center items-center gap-5">
              <div className="flex w-full">
                <Button className="invisible flex-none"> X </Button>
                <div className="grow flex justify-center items-center px-4 text-2xl font-bold"> Remove User </div>
                <Button className="flex-none" onClick={() => setIsRemovingUser(false)}> X </Button>
              </div>
              <div className="w-70"> Are you sure you want to remove ... from this company? </div>
              <Button className="w-full" onClick={() => setIsRemovingUser(false)}> Remove User </Button>
            </div>
          </Card>
        </div>
      )}

      <div className="flex flex-col justify-self-center items-center gap-8">

        <div className="font-bold text-4xl w-auto"> Manage Authorized Users </div>

        <Button 
          className="w-auto"
          onClick={() => setIsAddingUser(true)}
        > 
          Add user 
        </Button>
      
        {/* Table */}
        <Card className="w-150">
          {/* Header */}
          <div className="flex border-b-3"> 
            <div className="font-medium text-xl"> Authorized Users </div>
            <div className="grow"></div>
            <div className="font-medium text-xl"> Remove Users </div>
          </div>
          {/* Here all children go */}
          <div className="flex flex-col p2-3 divide-y-2">
            {/* Map all users to an actual div */}
            {isLoading && <p>Loading users...</p>}
            {error && <p className="text-red-500">Error: {error}</p>}

            {!isLoading && !error && (
              users.map((user) => (
                <div className="flex items-center py-2" key={user.username}> 
                  <div className=""> {user.username} </div>
                  <div className="grow"></div>
                  <Button className="!py-0" onClick={() => setIsRemovingUser(true)}> Remove </Button>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}