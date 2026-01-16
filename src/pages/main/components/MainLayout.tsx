import { type JSX, useState } from "react";
import { ThemeToggle } from "@/pages/main/components/ThemeToggle.tsx";
import { Link, useNavigate } from "react-router";
import { useUserStore } from "@/stores/useUserStore";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOutIcon, PanelLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppSidebarNav } from "@/pages/main/components/AppSidebarNav.tsx";

type MainLayoutProps = {
  children: JSX.Element;
};

export const MainLayout = ({ children }: MainLayoutProps) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigate = useNavigate();

  const userData = useUserStore((state) => state.user);
  const logOut = useUserStore((state) => state.logout);

  const handleLogOut = () => {
    logOut();
    navigate("/liquidaciones/identity/login");
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className={"bg-pp-bg-alt flex dark:bg-[#060606]"}>
      {/* Overlay para móvil */}
      {isSidebarOpen && (
        <div
          className="bg-opacity-50 fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <AppSidebarNav
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      />

      <div className={"min-w-0 flex-1"}>
        {/*header topbar */}
        <header
          className={`sticky top-0 z-10 mx-6 block min-h-[70px] rounded-b-sm pt-4 backdrop-blur-md transition-all duration-300 ease-in-out ${isSidebarOpen ? "lg:ml-[300px]" : "lg:ml-6"}`}
        >
          <div
            className={
              "bg-pp-bg flex h-[70px] w-full items-center justify-between rounded-sm border px-6 shadow-sm"
            }
          >
            <nav className={"flex items-center gap-2"}>
              <div className={"mr-4 flex items-center gap-4"}>
                <PanelLeft
                  strokeWidth={2}
                  className={
                    "hover:text-muted-foreground cursor-pointer transition-all duration-300"
                  }
                  onClick={toggleSidebar}
                />
                <Link
                  to={""}
                  className={cn(
                    "mr-4 flex items-center gap-2 opacity-100 transition-opacity duration-300 ease-in-out lg:mr-6",
                    isSidebarOpen && "pointer-events-none opacity-0",
                  )}
                >
                  <svg
                    viewBox="0 0 152.42952 113.85402"
                    version="1.1"
                    id="svg1"
                    className={"fill-accent-foreground h-8 w-8"}
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs id="defs1" />
                    <path
                      d="m 62.692969,112.4849 c -11.595,-2.818 -24.902,-11.895 -32.215,-21.975996 l -2.89,-3.981 9.81,-1.231 c 11.965,-1.502 23.283,-4.354 37.809,-9.528 24.598,-8.76 46.915001,-13.396 54.875001,-11.399 3.193,0.802 3.45,3.84 0.948,11.193 -6.004,17.65 -21.708,32.103996 -40.039001,36.853996 -7.286,1.889 -20.673,1.92 -28.298,0.068 z M 136.26697,79.035904 c 3.26,-8.024 3.216,-12.969 -0.145,-16.12 -2.44,-2.289 -3.241,-2.422 -14.25,-2.366 -13.088,0.067 -20.617,1.77 -44.425001,10.056 -38.328,13.339 -62.337,14.788 -72.7350003,4.39 -8.217,-8.217 -5.45500003,-23.925 6.4750003,-36.81 5.88,-6.351 8.01,-7.347 5.438,-2.542 -2.136,3.991 -1.869,14.64 0.431,17.18 2.843,3.142 10.295,4.33 19.402,3.096 8.816,-1.196 15.678,-3.072 36.249,-9.913 29.835001,-9.921 42.000001,-12.504 55.478001,-11.78 19.48,1.049 27.364,10.124 23.134,26.633 -2.142,8.362 -8.221,17.58 -14.58,22.108 l -2.913,2.074 z m -114.310001,-27.707 c -2,-0.807 -1.453,-6.752 1.29,-14.04 3.444,-9.15 7.272,-14.84 14.93,-22.194 20.887,-20.0570006 56.331,-20.1370006 77.260001,-0.176 4.93,4.702 11.27,12.619 11.27,14.072 0,0.385 -3.938,0.983 -8.75,1.328 -10.41,0.746 -26.288001,4.709 -46.552001,11.617 -20.7,7.057 -33.2,10.07 -41.38,9.976 -3.75,-0.043 -7.38,-0.306 -8.068,-0.583 z"
                      id="path1"
                    />
                  </svg>
                  <span
                    className={"md:text-md hidden font-bold md:inline-block"}
                  >
                    Tracusa
                  </span>
                </Link>
              </div>
            </nav>
            {/* Sección derecha: Theme Toggle + Usuario */}
            <div className={"flex items-center gap-4"}>
              <ThemeToggle />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <div className={"flex items-center gap-2"}>
                    <img
                      src={`data:image/jpeg;base64,${userData?.employee.employeePersonalDataDto.foto}`}
                      alt="Logo"
                      className={"h-[40px] w-[40px] rounded-full object-cover"}
                    />
                    <div className={"hidden flex-col text-sm md:flex"}>
                      <p className="font-medium">
                        {userData?.employee.employeePersonalDataDto.nombre +
                          " " +
                          userData?.employee.employeePersonalDataDto
                            .apellidoPaterno +
                          " " +
                          userData?.employee.employeePersonalDataDto
                            .apellidoMaterno}
                      </p>
                      <span className="text-muted-foreground text-xs">
                        {userData?.employee.employeePersonalDataDto.email}
                      </span>
                    </div>
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="start">
                  <DropdownMenuLabel>Mi cuenta</DropdownMenuLabel>
                  <DropdownMenuItem
                    className="flex items-center justify-between"
                    onClick={() => handleLogOut()}
                  >
                    Cerrar Sesión
                    <LogOutIcon className="ml-2" />
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        <div
          className={`mx-6 min-h-[calc(100vh-70px)] min-w-0 pt-4 pb-4 transition-all duration-300 ease-in-out ${isSidebarOpen ? "lg:ml-[300px]" : "lg:ml-6"}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
