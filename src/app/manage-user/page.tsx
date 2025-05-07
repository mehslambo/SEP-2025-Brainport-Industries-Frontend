"use client";

import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useState } from "react";

export default function ManageUserPage() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 flex justify-center items-center bg-black/75 z-50">
          <Card className="">
            <div className="flex flex-col justify-center items-center gap-5">
              <div className="flex w-full">
                <Button className="invisible flex-none"> X </Button>
                <div className="grow flex justify-center items-center px-4 text-2xl font-bold"> Add User </div>
                <Button className="flex-none" onClick={() => setIsOpen(false)}> X </Button>
              </div>
              <div className="w-70"> Type the username of the user you want to authenticate for this company. </div>
              <input
                type="text"
                id="User to Authenticate"
                name="Username"
                placeholder="Enter a username"
                className="border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Button onClick={() => setIsOpen(false)}> Add User To Company </Button>
            </div>
          </Card>
        </div>
      )}


      <div className="flex flex-col justify-self-center items-center gap-8">

        <div className="font-bold text-4xl w-auto"> Manage Authorized Users </div>

        <Button 
          className="w-auto"
          onClick={() => setIsOpen(true)}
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
          {/* Here all children go, ive added a few fake entries for now. */}
          <div className="flex flex-col p2-3 divide-y-2">
            {/* Here one such entry which can be reused later on with actual values. */}
            <div className="flex items-center py-2"> 
              <div className=""> Mike van der Zande </div>
              <div className="grow"></div>
              <Button className="!py-0"> Remove </Button>
            </div>
            <div className="flex items-center py-2"> 
              <div className=""> Mike van der Zande </div>
              <div className="grow"></div>
              <Button className="!py-0"> Remove </Button>
            </div>
            <div className="flex items-center py-2"> 
              <div className=""> Mike van der Zande </div>
              <div className="grow"></div>
              <Button className="!py-0"> Remove </Button>
            </div>
            <div className="flex items-center py-2"> 
              <div className=""> Mike van der Zande </div>
              <div className="grow"></div>
              <Button className="!py-0"> Remove </Button>
            </div>
            <div className="flex items-center py-2"> 
              <div className=""> Mike van der Zande </div>
              <div className="grow"></div>
              <Button className="!py-0"> Remove </Button>
            </div>
            <div className="flex items-center py-2"> 
              <div className=""> Mike van der Zande </div>
              <div className="grow"></div>
              <Button className="!py-0"> Remove </Button>
            </div>
            <div className="flex items-center py-2"> 
              <div className=""> Mike van der Zande </div>
              <div className="grow"></div>
              <Button className="!py-0"> Remove </Button>
            </div>
            <div className="flex items-center py-2"> 
              <div className=""> Mike van der Zande </div>
              <div className="grow"></div>
              <Button className="!py-0"> Remove </Button>
            </div>
            <div className="flex items-center py-2"> 
              <div className=""> Mike van der Zande </div>
              <div className="grow"></div>
              <Button className="!py-0"> Remove </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}