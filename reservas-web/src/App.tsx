import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "./context/ThemeContext";

// Layout principal
import MainLayout from "./layouts/MainLayout";

// Componente de protección de rutas
import PrivateRoute from "./routes/PrivateRoute";

// Páginas públicas
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

// Páginas de ADMINISTRADOR
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageBusinesses from "./pages/admin/ManageBusinesses";
import CreateBusinessForm from "./pages/admin/CreateBusinessForm";
/* 🏢 1. IMPORTA TU FORMULARIO DE EDICIÓN AQUÍ */
import EditBusinessForm from "./pages/admin/EditBusinessForm"; // ◄ Cambia el nombre si tu archivo se llama diferente
import CreateResourceForm from "./pages/admin/CreateResourceForm";
import UserManagement from "./pages/admin/UserManagement"; 
import ReportsManagement from "./pages/admin/ReportsManagement"; 

// Módulos operativos vinculados
import ResourceManagement from "./pages/ResourceManagement";
import ReservationManagement from "./pages/ReservationManagement";

// Páginas de EMPLEADO
import EmployeePanel from "./pages/EmployeePanel";
import EmployeeReservations from "./pages/employee/EmployeeReservations";
import EmployeeResources from "./pages/employee/EmployeeResources";
import EmployeeCreateReservation from "./pages/employee/EmployeeCreateReservation";

// Páginas de CLIENTE
import BusinessCatalog from "./pages/BusinessCatalog";
import BusinessDetail from "./pages/client/BusinessDetail";
import ClientReservations from "./pages/ClientReservations";

function App() {
  return (
    <>
      {/* Proveedor global de notificaciones */}
      <Toaster
        position="top-right"
        gutter={12}
        containerStyle={{ top: 20 }}
        toastOptions={{
          duration: 3500,
          style: {
            background: '#1a1a2e',
            color: '#e4e4e7',
            borderRadius: '12px',
            padding: '14px 18px',
            fontSize: '14px',
            fontWeight: 500,
            border: '1px solid rgba(255,255,255,0.06)',
            boxShadow: '0 20px 60px -12px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.03)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          },
          success: {
            iconTheme: { primary: '#34d399', secondary: '#1a1a2e' },
            style: { borderLeft: '3px solid #34d399' },
          },
          error: {
            iconTheme: { primary: '#f87171', secondary: '#1a1a2e' },
            style: { borderLeft: '3px solid #f87171' },
          },
        }}
      />

    <ThemeProvider>
      <Routes>
        {/* Redirección inicial */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Rutas públicas */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* 👑 PANEL DE ADMINISTRADOR (Protegido) */}
        <Route element={<PrivateRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<MainLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="businesses" element={<ManageBusinesses />} />
            <Route path="create-business" element={<CreateBusinessForm />} />
            
            {/* 🏢 2. AGREGA LA RUTA DE EDICIÓN AQUÍ */}
            <Route path="edit-business/:id" element={<EditBusinessForm />} /> 

            {/* Rutas de control operativo, personal y estadísticas */}
            <Route path="resources" element={<ResourceManagement />} />
            <Route path="create-resource" element={<CreateResourceForm />} />
            <Route path="reservations" element={<ReservationManagement />} />
            <Route path="users" element={<UserManagement />} /> 
            <Route path="reports" element={<ReportsManagement />} /> 
          </Route>
        </Route>

        {/* 🧑‍💼 PANEL DE EMPLEADO (Protegido) */}
        <Route element={<PrivateRoute allowedRoles={['EMPLOYEE']} />}>
          <Route path="/employee" element={<MainLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<EmployeePanel />} />
            <Route path="resources" element={<EmployeeResources />} />
            <Route path="reservations" element={<EmployeeReservations />} />
            <Route path="create-reservation" element={<EmployeeCreateReservation />} />
          </Route>
        </Route>

        {/* 👤 PANEL DE CLIENTE (Protegido) */}
        <Route element={<PrivateRoute allowedRoles={['CLIENT']} />}>
          <Route path="/client" element={<MainLayout />}>
            <Route index element={<Navigate to="catalog" replace />} />
            <Route path="catalog" element={<BusinessCatalog />} />
            <Route path="catalog/:id" element={<BusinessDetail />} />
            <Route path="my-reservations" element={<ClientReservations />} />
          </Route>
        </Route>

        {/* Comodín para rutas no encontradas o accesos no autorizados */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </ThemeProvider>
    </>
  );
}

export default App;