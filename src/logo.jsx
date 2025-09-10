import { Box, Typography } from "@mui/material";

const Logo = () => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "0px",
        gap: "16px",
        width: "390px",
        height: "107px",
        flex: "none",
        order: 1,
        alignSelf: "stretch",
        flexGrow: 0,
      }}
    >
      {/* الجزء العلوي (الأيقونات) */}
      <Box
        sx={{
          position: "relative",
          width: "66px",
          height: "66px",
          flex: "none",
          order: 0,
          flexGrow: 0,
        }}
      >
        {/* المثلث الأول */}
        <Box
          sx={{
            position: "absolute",
            left: "41.54%",
            right: "46.78%",
            top: "19.09%",
            bottom: "38.32%",
            backgroundColor: "#1C2A3A",
          }}
        />

        {/* المثلث الثاني */}
        <Box
          sx={{
            position: "absolute",
            left: "46.78%",
            right: "41.54%",
            top: "0%",
            bottom: "57.41%",
            backgroundColor: "#1C2A3A",
          }}
        />
      </Box>

      {/* النص "HealthPal" */}
      <Typography
        sx={{
          width: "95px",
          height: "25px",
          fontFamily: '"Poppins", sans-serif',
          fontStyle: "normal",
          fontWeight: 400,
          fontSize: "20px",
          lineHeight: "125%",
          color: "#6B7280",
          flex: "none",
          order: 1,
          flexGrow: 0,
        }}
      >
        HealthPal
      </Typography>
    </Box>
  );
};

export default Logo;
