import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Login from "../Login";

jest.mock("@contentpi/lib", () => ({
  redirectTo: jest.fn(),
}));

const mockLogin = jest.fn();

function renderLogin(overrides?: Partial<React.ComponentProps<typeof Login>>) {
  return render(<Login login={mockLogin} currentUrl="/dashboard" {...overrides} />);
}

beforeEach(() => {
  mockLogin.mockReset();
});

describe("Login component", () => {
  it("renders the email and password inputs", () => {
    renderLogin();
    expect(screen.getByPlaceholderText("Email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument();
  });

  it("renders a login button", () => {
    renderLogin();
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
  });

  it("updates email and password fields on input", () => {
    renderLogin();
    const emailInput = screen.getByPlaceholderText("Email");
    const passwordInput = screen.getByPlaceholderText(/password/i);

    fireEvent.change(emailInput, { target: { name: "email", value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { name: "password", value: "secret" } });

    expect(emailInput).toHaveValue("test@example.com");
    expect(passwordInput).toHaveValue("secret");
  });

  it("calls login with the entered credentials on submit", async () => {
    mockLogin.mockResolvedValue("token-abc");
    renderLogin();

    fireEvent.change(screen.getByPlaceholderText("Email"), {
      target: { name: "email", value: "user@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { name: "password", value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: "user@example.com",
        password: "password123",
      });
    });
  });

  it("shows an error message when login returns an error", async () => {
    mockLogin.mockResolvedValue({ error: true, message: "Invalid credentials" });
    renderLogin();

    fireEvent.change(screen.getByPlaceholderText("Email"), {
      target: { name: "email", value: "bad@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { name: "password", value: "wrong" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      expect(screen.getByText("Invalid credentials")).toBeInTheDocument();
    });
  });

  it("does not show an error message initially", () => {
    renderLogin();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument(); // relies on role="alert" in Login.tsx
  });
});
