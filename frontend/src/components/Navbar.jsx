import { Link, useNavigate } from "react-router-dom";
import BsNavbar from "react-bootstrap/Navbar";
import Nav from "react-bootstrap/Nav";
import Container from "react-bootstrap/Container";
import NavDropdown from "react-bootstrap/NavDropdown";
import Badge from "react-bootstrap/Badge";
import {
  Warehouse,
  Bell,
  User as UserIcon,
  Settings,
  LogOut,
} from "lucide-react";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("userInfo"));

  const handleLogout = () => {
    localStorage.removeItem("userInfo");
    navigate("/login");
  };

  return (
    <BsNavbar bg="white" expand="lg" className="shadow-sm px-3 sticky-top">
      <Container fluid>
        {/* BRAND */}
        {/* FIXED: Added marginLeft: "60px" to push logo right, clearing the sidebar button */}
        <BsNavbar.Brand
          as={Link}
          to="/"
          className="d-flex align-items-center gap-2"
          style={{ marginLeft: "60px" }}
        >
          <div className="bg-primary text-white p-1 rounded">
            <Warehouse size={20} />
          </div>
          <span className="fw-bold text-primary">IMS Cosmetics</span>
        </BsNavbar.Brand>

        {/* Mobile Menu Toggle */}
        <BsNavbar.Toggle aria-controls="basic-navbar-nav" />

        <BsNavbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center gap-3">
            {/* If NOT logged in */}
            {!user ? (
              <>
                <Nav.Link as={Link} to="/login" className="fw-medium">
                  Login
                </Nav.Link>
                <Nav.Link
                  as={Link}
                  to="/register"
                  className="btn btn-primary text-white px-4 py-1 rounded-pill"
                >
                  Register
                </Nav.Link>
              </>
            ) : (
              <>
                {/* 1. STATIC ROLE TEXT (Admin Only) */}
                {user.role === "Admin" && (
                  <span className="badge bg-light text-dark border border-secondary-subtle">
                    Admin Dashboard
                  </span>
                )}

                {/* 2. NOTIFICATION ICON */}
                <Nav.Link href="#" className="position-relative text-secondary">
                  <Bell size={20} />
                  {/* Notification Badge count */}
                  <Badge
                    pill
                    bg="danger"
                    className="position-absolute top-0 start-100 translate-middle border border-light p-1"
                    style={{ fontSize: "0.6rem" }}
                  >
                    3
                  </Badge>
                </Nav.Link>

                {/* 3. VERTICAL DIVIDER (Desktop only) */}
                <div
                  className="vr d-none d-lg-block text-secondary"
                  style={{ height: "25px" }}
                ></div>

                {/* 4. USER PROFILE DROPDOWN */}
                <NavDropdown
                  title={
                    <div className="d-inline-flex align-items-center gap-2">
                      <div
                        className="bg-light rounded-circle p-1 border d-flex justify-content-center align-items-center"
                        style={{ width: "32px", height: "32px" }}
                      >
                        <UserIcon size={18} className="text-secondary" />
                      </div>
                      <span className="fw-medium text-dark">{user.name}</span>
                    </div>
                  }
                  id="user-dropdown"
                  align="end"
                >
                  <NavDropdown.Item as={Link} to="/profile">
                    <UserIcon size={16} className="me-2 text-muted" /> My
                    Profile
                  </NavDropdown.Item>
                  <NavDropdown.Item as={Link} to="/settings">
                    <Settings size={16} className="me-2 text-muted" /> Settings
                  </NavDropdown.Item>

                  <NavDropdown.Divider />

                  {/* Logout is now hidden nicely inside the menu */}
                  <NavDropdown.Item
                    onClick={handleLogout}
                    className="text-danger"
                  >
                    <LogOut size={16} className="me-2" /> Logout
                  </NavDropdown.Item>
                </NavDropdown>
              </>
            )}
          </Nav>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
}
