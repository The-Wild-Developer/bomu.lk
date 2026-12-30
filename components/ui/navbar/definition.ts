export interface SubLinkProps {
  id: string;
  path: string;
  name: string;
  subLinks?: SubLinkProps[];
}

export interface NavLinkProps {
  id: string;
  path: string;
  name: string;
  subLinks?: SubLinkProps[];
}

export const sectionLinks: NavLinkProps[] = [
  { id: "home", path: "#home", name: "Home" },
  { id: "about", path: "#about", name: "About" },
  { id: "charges", path: "#charges", name: "Charges" },
  { id: "reviews", path: "#reviews", name: "Reviews" },
  { id: "contact-us", path: "#contact", name: "Contact Us" },
];

export interface NavDropdownProps extends NavLinkProps { }
