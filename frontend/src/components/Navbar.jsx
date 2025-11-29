import { Link, useNavigate } from "react-router-dom";
import Navbar from "react-bootstrap/Navbar";
import Nav from "react-bootstrap/Nav";
import Container from "react-bootstrap/Container";
import Button from "react-bootstrap/Button";
import { Warehouse } from "lucide-react";

export default function TopNavbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("userInfo"));

  const handleLogout = () => {
    localStorage.removeItem("userInfo");
    navigate("/login");
  };

  return (
    <Navbar bg="light" expand="lg" className="shadow-sm px-3">
      <Container>
        {/* BRAND */}
        <Navbar.Brand
          as={Link}
          to="/"
          className="d-flex align-items-center gap-2"
        >
          <Warehouse size={22} />
          <span className="fw-bold">IMS Cosmetics</span>
        </Navbar.Brand>

        {/* Mobile Menu Toggle */}
        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            {/* If NOT logged in */}
            {!user ? (
              <>
                <Nav.Link as={Link} to="/login">
                  Login
                </Nav.Link>
                <Nav.Link as={Link} to="/register">
                  Register
                </Nav.Link>
              </>
            ) : (
              <>
                {/* Admin Dashboard */}
                {user.role === "Admin" && (
                  <Nav.Link as={Link} to="/admin/dashboard">
                    Admin Dashboard
                  </Nav.Link>
                )}

                {/* User Dashboard */}
                {user.role === "User" && (
                  <Nav.Link as={Link} to="/user-dashboard">
                    User Dashboard
                  </Nav.Link>
                )}

                {/* Logout Button */}
                <Button
                  variant="outline-danger"
                  size="sm"
                  className="ms-3"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
