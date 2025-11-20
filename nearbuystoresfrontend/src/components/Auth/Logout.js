import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';


function Logout() {
  const navigate = useNavigate();
  useEffect(() => {
    const logout = async () => {
        localStorage.removeItem('token');
        navigate('/login');  
    };

    logout();
  }, [navigate]);

  return null; // Optional loading indicator or message
}

export default Logout;
