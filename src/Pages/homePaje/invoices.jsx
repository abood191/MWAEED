import { Box } from "@mui/material";
import Header from "./Header.jsx";

const Invoices = () => {
  return (
    <Box sx={{ height: 600, mx: "auto" }}>
      <Header title="Delete" subTitle="List of" />
      <div style={{ height: "80vh" }}></div>
    </Box>
  );
};

export default Invoices;
