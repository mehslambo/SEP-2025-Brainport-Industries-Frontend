import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

export default function ManageUserPage() {
  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-self-center items-center gap-8">

        <div className="font-kievit font-bold text-4xl w-auto"> Manage Authorized Users </div>

        <Button className="w-auto"> Add user </Button>
      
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