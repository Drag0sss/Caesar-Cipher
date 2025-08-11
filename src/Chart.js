import * as React from "react";
import { BarChart } from "@mui/x-charts/BarChart";
import { Box, Typography } from "@mui/material";

const letterDistribution = [
  { letter: "a", frequency: 8.17 },
  { letter: "b", frequency: 1.49 },
  { letter: "c", frequency: 2.78 },
  { letter: "d", frequency: 4.25 },
  { letter: "e", frequency: 12.7 },
  { letter: "f", frequency: 2.23 },
  { letter: "g", frequency: 2.02 },
  { letter: "h", frequency: 6.09 },
  { letter: "i", frequency: 6.97 },
  { letter: "j", frequency: 0.15 },
  { letter: "k", frequency: 0.77 },
  { letter: "l", frequency: 4.03 },
  { letter: "m", frequency: 2.41 },
  { letter: "n", frequency: 6.75 },
  { letter: "o", frequency: 7.51 },
  { letter: "p", frequency: 1.93 },
  { letter: "q", frequency: 0.1 },
  { letter: "r", frequency: 5.99 },
  { letter: "s", frequency: 6.33 },
  { letter: "t", frequency: 9.06 },
  { letter: "u", frequency: 2.76 },
  { letter: "v", frequency: 0.98 },
  { letter: "w", frequency: 2.36 },
  { letter: "x", frequency: 0.15 },
  { letter: "y", frequency: 1.97 },
  { letter: "z", frequency: 0.07 },
];

export default function LetterFrequencyChart() {
  return (
    <Box
      sx={{
        width: "1000px",
        margin: "0 auto",
        padding: 4,
        bgcolor: "#0d0d2c",
        borderRadius: 4,
        boxShadow: "0 0 20px rgba(0,191,255,0.3)",
      }}
    >
      <Typography
        variant="h5"
        sx={{
          textAlign: "center",
          color: "#a2ddf0ff",
          mb: 2,
          fontFamily: "Outfit, sans-serif",
          textShadow: "0 0 10px rgba(0, 191, 255, 0.6)",
        }}
      >
        English Letter Frequency
      </Typography>
      <BarChart
        xAxis={[
          {
            data: letterDistribution.map((d) => d.letter),
            label: "Letter",
            scaleType: "band",
            tickLabelStyle: {
              fill: "#a2ddf0ff",
              fontFamily: "Courier New",
              fontSize: 14,
            },
          },
        ]}
        yAxis={[
          {
            label: "Frequency (%)",
            tickLabelStyle: { fill: "#a2ddf0ff", fontSize: 14 },
          },
        ]}
        series={[
          {
            data: letterDistribution.map((d) => d.frequency),
            color: "#00bfff",
            label: "Frequency",
          },
        ]}
        height={400}
        sx={{
          ".MuiChartsAxisLine-root, .MuiChartsTick-root": {
            stroke: "#00bfff",
          },
        }}
      />
    </Box>
  );
}
