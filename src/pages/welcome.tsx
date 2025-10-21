import { useState } from "react";
import { useNavigate } from "react-router-dom";
import RoleCard from "../components/RoleCard";


const Welcome = () => {
  const navigate = useNavigate();
  const [showAnimation, setShowAnimation] = useState(false);

  const handleRoleSelect = (role: "Leadership"|"Admin" | "Flightops" | "Crew") =>
  {
    localStorage.setItem("userRole", role);
    setShowAnimation(true);
    setTimeout(() => {
      if (role === "Admin") 
      {
        navigate("/admin/documents");}
      else if (role === "Flightops")
      {
        navigate("/flightops/urti_page");
      }
      else if(role ==="Leadership"){
        navigate("/dashboard")
      }
      else {
        navigate("/crew/dashboard");
      }
    }, 900);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-right relative px-4"
       style={{ backgroundImage: `url(/images/Crewimage.png)` }}
    >

      {/* Content */}
      <div className="relative z-10 text-center max-w-4xl w-full p-8 rounded-xl shadow-xl bg-white/5">
        <img src="/images/ifslogo.svg" alt="IFSLogo" className="mx-auto mb-4 w-24 h-24 ml-80 -mt-10 " />
        <h1 className="text-4xl font-extrabold mb-4 text-[#000099] tracking-wide ">
          Welcome to 6E-365-IFS
        </h1>
        <p className="mb-4 text-[#000099] text-lg" >
          Please select your role to continue
        </p>
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 justify-items-center">
        <RoleCard role="Leadership" onSelect={handleRoleSelect} />
        <RoleCard role="Admin" onSelect={handleRoleSelect} />
        <RoleCard role="Crew" onSelect={handleRoleSelect} />
        <RoleCard role="Flightops" onSelect={handleRoleSelect} />
      </div>

      </div>
    </div>
  );
};

export default Welcome;