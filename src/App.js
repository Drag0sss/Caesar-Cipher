import * as React from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActionArea from "@mui/material/CardActionArea";
import Chart from "./Chart";
import { IconButton } from "@mui/material";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import GitHubIcon from "@mui/icons-material/GitHub";
import Link from "@mui/material/Link";

function App() {
  const [mode, setMode] = React.useState("encrypt");
  const [text, setText] = React.useState("");
  const [shift, setShift] = React.useState(3);
  const [result, setResult] = React.useState("");
  const [selectedCard, setSelectedCard] = React.useState(0);
  const [distribution, setDistribution] = React.useState(null);
  const [breakText, setBreakText] = React.useState("");
  const [decryptedText, setDecryptedText] = React.useState("");
  const [bestShift, setBestShift] = React.useState(null);
  const [bestDistance, setBestDistance] = React.useState(null);

  const TOP_N = 5;

  const theme = createTheme({
    palette: {
      primary: {
        main: "#070F2B",
      },
      secondary: {
        main: "#1B1A55",
      },
      error: {
        main: "#C5172E",
      },
      background: {
        default: "#051221",
        paper: "#1B1A55",
      },
      text: {
        primary: "#fff",
      },
    },
    typography: {
      fontFamily: '"Outfit", "Outfit", sans-serif',
    },
    components: {
      MuiTextField: {
        styleOverrides: {
          root: {
            "& input": {
              color: "#fff",
            },
            "& label": {
              color: "rgba(255, 255, 255, 0.7)",
            },
            "& label.Mui-focused": {
              color: "rgba(255, 255, 255, 0.7)",
            },
            "& .MuiOutlinedInput-root": {
              "& fieldset": {
                borderColor: "#fff",
              },
              "&:hover fieldset": {
                borderColor: "#fff",
              },
              "&.Mui-focused fieldset": {
                borderColor: "#fff",
              },
            },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            color: "#fff",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "rgba(9, 108, 141, 1)",
              borderWidth: "1px",
              borderRadius: "8px",
              boxShadow: "0 0 8px 2px rgba(49, 155, 191, 0.3)",
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "rgba(9, 108, 141, 1)",
              boxShadow: "0 0 8px 8px rgba(0,154,205,0.5)",
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: "rgba(9, 108, 141, 1)",
              boxShadow: "0 0 10px 4px rgba(0,127,255,0.7)",
            },
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          icon: {
            color: "#fff",
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            color: "#fff",
          },
        },
      },
    },
  });

  const encryptText = (text, shift) => {
    let result = "";

    for (let i = 0; i < text.length; i++) {
      const char = text[i];

      if (char >= "A" && char <= "Z") {
        const first = "A".charCodeAt(0);
        const encryptedChar = String.fromCharCode(
          ((char.charCodeAt(0) - first + shift) % 26) + first
        );
        result += encryptedChar;
      } else if (char >= "a" && char <= "z") {
        const first = "a".charCodeAt(0);
        const encryptedChar = String.fromCharCode(
          ((char.charCodeAt(0) - first + shift) % 26) + first
        );
        result += encryptedChar;
      } else {
        result += char;
      }
    }

    return result;
  };

  const decryptText = (text, shift) => {
    return encryptText(text, 26 - shift);
  };

  const computeHistogram = (breakText) => {
    const histogram = new Array(26).fill(0);

    for (let i = 0; i < breakText.length; i++) {
      const low = breakText[i].toLowerCase();

      if (low >= "a" && low <= "z") {
        const index = low.charCodeAt(0) - "a".charCodeAt(0);
        histogram[index]++;
      }
    }

    return histogram;
  };

  const chiSquaredDistance = (hist1, hist2) => {
    let letters = 0;
    let s = 0;

    for (let i = 0; i < 26; i++) {
      letters += hist1[i];
    }

    for (let i = 0; i < 26; i++) {
      if (hist1[i] !== 0) {
        const expected = (letters * hist2[i]) / 100;
        s += (expected - hist1[i]) ** 2 / hist1[i];
      }
    }

    return s;
  };

  const euclideanDistance = (hist1, hist2) => {
    let letters = 0;
    let s = 0;

    for (let i = 0; i < 26; i++) {
      letters += hist1[i];
    }

    for (let i = 0; i < 26; i++) {
      const diff = (letters * hist2[i]) / 100 - hist1[i];
      s += Math.sqrt(diff * diff);
    }

    return s;
  };

  const cosineDistance = (hist1, hist2) => {
    let s1 = 0,
      s2 = 0,
      s3 = 0;
    let letters = 0;

    for (let i = 0; i < 26; i++) {
      letters += hist1[i];
    }

    for (let i = 0; i < 26; i++) {
      const val2 = (letters * hist2[i]) / 100;
      s1 += hist1[i] * val2;
      s2 += hist1[i] * hist1[i];
      s3 += val2 * val2;
    }

    return 1 - s1 / (Math.sqrt(s2) * Math.sqrt(s3));
  };

  const bubbleSort = (distances, shifts) => {
    let n = distances.length;
    let sorted = false;

    while (!sorted) {
      sorted = true;
      for (let i = 0; i < n - 1; i++) {
        if (distances[i] > distances[i + 1]) {
          // swap distanțe
          [distances[i], distances[i + 1]] = [distances[i + 1], distances[i]];
          // swap shifturi
          [shifts[i], shifts[i + 1]] = [shifts[i + 1], shifts[i]];
          sorted = false;
        }
      }
    }
  };

  const breakCaesarCipher = (text, distribution, distanceFunction) => {
    let topShifts = [];
    let topDistances = [];

    for (let shift = 1; shift <= 25; shift++) {
      const decrypted = decryptText(text, shift);

      const hist = computeHistogram(decrypted);

      const dist = distanceFunction(hist, distribution);

      topDistances.push(dist);
      topShifts.push(shift);
    }

    bubbleSort(topDistances, topShifts);

    return {
      shifts: topShifts.slice(0, TOP_N),
      distances: topDistances.slice(0, TOP_N),
      bestDecrypted: decryptText(text, topShifts[0]),
    };
  };

  const handleClick = () => {
    document
      .getElementById("break-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleClick2 = () => {
    document
      .getElementById("break-section2")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCardClick = (id) => {
    setSelectedCard(id);
    const distanceFunction = cards[id].function;
    const result = breakCaesarCipher(breakText, distribution, distanceFunction);
    setDecryptedText(result.bestDecrypted);
    setBestDistance(result.distances[0]);
    setBestShift(result.shifts[0]);
  };

  React.useEffect(() => {
    let shiftValue = parseInt(shift);

    if (mode === "encrypt") {
      setResult(encryptText(text, shiftValue));
    } else if (mode === "decrypt") {
      setResult(decryptText(text, shiftValue));
    } else {
      setResult("Unknown mode selected.");
    }
  }, [text, shift, mode]);

  React.useEffect(() => {
    fetch("/distribution.json")
      .then((response) => response.json())
      .then((data) => {
        const letters = "abcdefghijklmnopqrstuvwxyz";
        const distributionArray = letters
          .split("")
          .map((letter) => data[letter]);

        setDistribution(distributionArray);
      });
  }, []);

  const cards = [
    {
      id: 1,
      title: "Chi-Squared Distance",
      description: "",
      function: chiSquaredDistance,
    },
    {
      id: 2,
      title: "Cosine distance",
      description: "",
      function: cosineDistance,
    },
    {
      id: 3,
      title: "Euclidean distance",
      description: "",
      function: euclideanDistance,
    },
  ];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          background: "linear-gradient(135deg, #0D1117, #0B1A2C)",
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Box
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            alignItems: "center",
            marginTop: "10px",
            width: "800px",
          }}
        >
          <Typography
            variant="h2"
            style={{
              color: "#a2ddf0ff",
              fontFamily: '"Courier New", Courier, monospace',
              fontWeight: "bold",
              letterSpacing: "2px",
              textShadow:
                "0 0 10px rgba(0, 191, 255, 0.6), 0 0 20px rgba(0, 191, 255, 0.4)",
            }}
          >
            caesar Cipher
          </Typography>
          <Box
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              gap: "32px",
              width: "100%",
            }}
          >
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Typography variant="subtitle2" color="grey">
                Text
              </Typography>
              <TextField
                id="outlined-basic"
                placeholder="Enter your text"
                variant="outlined"
                color="primary"
                sx={{ width: "400px" }}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Typography variant="subtitle2" color="grey">
                Shift
              </Typography>
              <TextField
                id="outlined-basic"
                placeholder="Enter shift value"
                variant="outlined"
                color="primary"
                sx={{ width: "200px" }}
                value={shift}
                onChange={(e) => setShift(e.target.value)}
              />
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Typography variant="subtitle2" color="grey">
                Mode
              </Typography>
              <Select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                color="primary"
                variant="outlined"
              >
                <MenuItem value="encrypt">Encrypt</MenuItem>
                <MenuItem value="decrypt">Decrypt</MenuItem>
              </Select>
            </Box>
          </Box>
          <TextField
            placeholder="Result"
            multiline
            fullWidth
            value={result}
            slotProps={{
              readOnly: true,
            }}
            sx={{ width: "768px" }}
          />

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              marginTop: "20px",
              width: "100%",
              gap: 2,
            }}
          >
            <Button
              onClick={handleClick}
              sx={{
                textTransform: "none",
                fontWeight: "bold",
                color: "rgba(255, 255, 255, 0.7)",
                backgroundColor: "transparent",
                border: "none",
                overflow: "hidden",
                fontSize: "18px",

                "&::after": {
                  content: '""',
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  height: "3px",
                  width: 0,
                  backgroundColor: "rgba(255, 255, 255, 0.7)",
                  transition: "width 1s ease",
                },

                "&:hover::after": {
                  width: "100%",
                },
              }}
            >
              I want to break a code
            </Button>
            <Divider
              orientation="horizontal"
              sx={{
                mx: 1,
                borderColor: "rgba(0, 191, 255, 0.5)",
                width: "200px",
                boxShadow: "0 0 12px rgba(254, 254, 254, 0.5)",
                animation: "pulseShadow 3s infinite ease-in-out",
                "@keyframes pulseShadow": {
                  "0%": { boxShadow: "0 0 2px rgba(0,255,255,0.3)" },
                  "50%": { boxShadow: "0 0 12px 4px rgba(0, 255, 255, 0.37)" },
                  "100%": { boxShadow: "0 0 2px rgba(0,255,255,0.3)" },
                },
              }}
            />
            <Button
              onClick={handleClick2}
              sx={{
                textTransform: "none",
                fontWeight: "bold",
                color: "rgba(255, 255, 255, 0.7)",
                backgroundColor: "transparent",
                border: "none",
                overflow: "hidden",
                fontSize: "18px",

                "&::after": {
                  content: '""',
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  height: "3px",
                  width: 0,
                  backgroundColor: "rgba(255, 255, 255, 0.7)",
                  transition: "width 1s ease",
                },

                "&:hover::after": {
                  width: "100%",
                },
              }}
            >
              How does it work?
            </Button>
          </Box>
        </Box>
      </Box>
      <Box
        id="break-section"
        sx={{
          marginTop: "100px",
          background: "linear-gradient(135deg, #0D1117, #0B1A2C)",
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 6,
            alignItems: "center",
          }}
        >
          <Typography
            variant="h4"
            style={{
              color: "#a2ddf0ff",
              fontFamily: '"Courier New", Courier, monospace',
              fontWeight: "bold",
              letterSpacing: "2px",
              textShadow:
                "0 0 10px rgba(0, 191, 255, 0.6), 0 0 20px rgba(0, 191, 255, 0.4)",
            }}
          >
            enter Your encrypted text
          </Typography>
          <TextField
            id="outlined-basic"
            placeholder="For example: khoor"
            variant="outlined"
            color="primary"
            sx={{ width: "600px" }}
            value={breakText}
            onChange={(e) => setBreakText(e.target.value)}
          />
          <Divider
            orientation="horizontal"
            sx={{
              mx: 1,
              borderColor: "rgba(0, 191, 255, 0.5)",
              width: "1000px",
              boxShadow: "0 0 12px rgba(254, 254, 254, 0.5)",
              animation: "pulseShadow 3s infinite ease-in-out",
              "@keyframes pulseShadow": {
                "0%": { boxShadow: "0 0 2px rgba(0,255,255,0.3)" },
                "50%": { boxShadow: "0 0 12px 4px rgba(0, 255, 255, 0.37)" },
                "100%": { boxShadow: "0 0 2px rgba(0,255,255,0.3)" },
              },
            }}
          />
          <Typography
            variant="h4"
            style={{
              color: "#a2ddf0ff",
              fontFamily: '"Courier New", Courier, monospace',
              fontWeight: "bold",
              letterSpacing: "2px",
              textShadow:
                "0 0 10px rgba(0, 191, 255, 0.6), 0 0 20px rgba(0, 191, 255, 0.4)",
            }}
          >
            choose A distance metric
          </Typography>
          <Box
            sx={{
              width: "100%",
              display: "flex",
              gridTemplateColumns:
                "repeat(auto-fill, minmax(min(200px, 100%), 1fr))",
              gap: 4,
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {cards.map((card, index) => (
              <Card
                sx={{
                  backgroundColor: "#1B1A55",
                  color: "#fff",
                  borderRadius: "8px",
                  boxShadow:
                    selectedCard === index
                      ? "0 0 15px 4px rgba(0,127,255,0.7)"
                      : "0 0 8px rgba(0,127,255,0.3)",
                  transition: "box-shadow 0.3s ease, transform 0.3s ease",
                  "&:hover": {
                    transform: "scale(1.03)",
                    boxShadow: "0 0 12px 6px rgba(0,191,255,0.5)",
                  },
                  minWidth: 400,
                  maxWidth: 600,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <CardActionArea
                  onClick={() => handleCardClick(index)}
                  data-active={selectedCard === index ? "" : undefined}
                  sx={{
                    height: "100%",
                    "&[data-active]": {
                      backgroundColor: "action.selected",
                      "&:hover": {
                        backgroundColor: "action.selectedHover",
                      },
                    },
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                  }}
                >
                  <CardContent sx={{ height: "100%" }}>
                    <Typography
                      variant="h5"
                      component="div"
                      style={{
                        color: "#a2ddf0ff",
                        fontFamily: '"Courier New", Courier, monospace',
                        fontWeight: "bold",
                        letterSpacing: "2px",
                        textShadow:
                          "0 0 10px rgba(0, 191, 255, 0.6), 0 0 20px rgba(0, 191, 255, 0.4)",
                      }}
                    >
                      {card.title}
                    </Typography>
                    <Typography
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        color: "#a2ddf0ff",
                        fontFamily: '"Courier New", Courier, monospace',
                        fontWeight: "bold",
                        letterSpacing: "2px",
                      }}
                    >
                      {card.description}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            ))}
          </Box>
          <Box
            sx={{
              width: "100%",
              display: "flex",
              gap: 3,
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "stretch",
              height: "100%",
              mt: 2,
            }}
          >
            <TextField
              value={decryptedText}
              multiline
              rows={4}
              margin="normal"
              placeholder="Your result"
              justifyContent="center"
              alignItems="center"
              sx={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                height: "100%",
              }}
              inputProps={{
                sx: {
                  textAlign: "center", // aliniere pe orizontală
                  "& textarea": {
                    textAlign: "center", // centrare efectivă a textului în <textarea>
                  },
                },
              }}
            />
            <Box
              sx={{
                p: 2,
                bgcolor: "#0d0d2cff",
                borderRadius: 2,
                color: "white",
                boxShadow: 3,
                width: "100%",
                margin: "auto",
                height: "120px",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: "8px",
                boxShadow: "0 0 15px 4px rgba(0,127,255,0.7)",
                transition: "box-shadow 0.3s ease, transform 0.3s ease",
              }}
            >
              <Typography
                variant="h5"
                component="div"
                style={{
                  color: "#a2ddf0ff",
                  fontFamily: '"Outfit", Outfit, monospace',
                  fontWeight: "bold",
                  letterSpacing: "2px",
                }}
              >
                BEST DISTANCE:
                <Typography
                  variant="h5"
                  component="div"
                  style={{
                    color: "#ff0000ff",
                    fontFamily: '"Outfit", Outfit, monospace',
                    fontWeight: "bold",
                    letterSpacing: "2px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {bestDistance}
                </Typography>
              </Typography>
            </Box>
            <Box
              sx={{
                p: 2,
                bgcolor: "#0d0d2cff",
                borderRadius: 2,
                color: "white",
                boxShadow: 3,
                width: "100%",
                margin: "auto",
                height: "120px",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: "8px",
                boxShadow: "0 0 15px 4px rgba(0,127,255,0.7)",
                transition: "box-shadow 0.3s ease, transform 0.3s ease",
              }}
            >
              <Typography
                variant="h5"
                component="div"
                style={{
                  color: "#a2ddf0ff",
                  fontFamily: '"Outfit", Outfit, monospace',
                  fontWeight: "bold",
                  letterSpacing: "2px",
                }}
              >
                BEST SHIFT:
                <Typography
                  variant="h5"
                  component="div"
                  style={{
                    color: "#ff0000ff",
                    fontFamily: '"Outfit", Outfit, monospace',
                    fontWeight: "bold",
                    letterSpacing: "2px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {bestShift}
                </Typography>
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
      <Box
        id="break-section2"
        sx={{
          background: "linear-gradient(135deg, #0D1117, #0B1A2C)",
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "flex-start",
            gap: 4,
            width: "100%",
            maxWidth: "1300px",
            padding: 2,
            flexWrap: "wrap",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                backgroundColor: "#1B1A55",
                color: "#fff",
                borderRadius: "8px",
                boxShadow: "0 0 8px rgba(0,127,255,0.3)",
                transition: "box-shadow 0.3s ease, transform 0.3s ease",
                "&:hover": {
                  transform: "scale(1.03)",
                  boxShadow: "0 0 12px 6px rgba(0,191,255,0.5)",
                },
                width: "500px",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                padding: 4,
                gap: 4,
              }}
            >
              <Typography
                variant="h4"
                sx={{
                  fontFamily: "Outfit, sans-serif",
                  fontWeight: 600,
                  marginBottom: 2,
                  maxWidth: "800px",
                  margin: "0 auto",
                  padding: "0 16px",
                  textAlign: "justify",
                  fontWeight: "bold",
                  textAlign: "center",
                  textShadow: ` 0 0 5px #1B1A55,
                                0 0 10px #1B1A55,
                                0 0 20px #0ff,
                                0 0 40px #0ff
                              `,
                }}
              >
                What can you develop on this website?
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  fontFamily: "Outfit, sans-serif",
                  fontWeight: 600,
                  marginBottom: 4,
                  maxWidth: "800px",
                  margin: "0 auto",
                  padding: "0 16px",
                  textAlign: "justify",
                }}
              >
                Welcome to the Caesar Cipher Playground — a simple and
                interactive tool for classical cryptography. Here, you can
                encrypt and decrypt messages using the Caesar Cipher with any
                key you choose. If you don’t know the key, you can also break
                the cipher using frequency analysis and distance metrics like
                Chi-Squared, Euclidean, and Cosine similarity. This site offers
                a hands-on way to learn about encryption, decryption, and
                cryptanalysis techniques.
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                backgroundColor: "#1B1A55",
                color: "#fff",
                borderRadius: "8px",
                boxShadow: "0 0 8px rgba(0,127,255,0.3)",
                transition: "box-shadow 0.3s ease, transform 0.3s ease",
                "&:hover": {
                  transform: "scale(1.03)",
                  boxShadow: "0 0 12px 6px rgba(0,191,255,0.5)",
                },
                width: "500px",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                padding: 4,
                gap: 4,
              }}
            >
              <Typography
                variant="h4"
                sx={{
                  fontFamily: "Outfit, sans-serif",
                  fontWeight: 600,
                  marginBottom: 2,
                  maxWidth: "800px",
                  margin: "0 auto",
                  padding: "0 16px",
                  textAlign: "justify",
                  fontWeight: "bold",
                  textAlign: "center",
                  textShadow: ` 0 0 5px #1B1A55,
                                0 0 10px #1B1A55,
                                0 0 20px #0ff,
                                0 0 40px #0ff
                              `,
                }}
              >
                What is Caesar Cipher?
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  fontFamily: "Outfit, sans-serif",
                  fontWeight: 600,
                  marginBottom: 4,
                  maxWidth: "800px",
                  margin: "0 auto",
                  padding: "0 16px",
                  textAlign: "justify",
                }}
              >
                The Caesar Cipher is one of the simplest and oldest methods of
                encrypting messages, named after Julius Caesar, who reportedly
                used it to protect his military communications. This technique
                involves shifting the letters of the alphabet by a fixed number
                of places. For example, with a shift of three, the letter 'A'
                becomes 'D', 'B' becomes 'E', and so on. Despite its simplicity,
                the Caesar Cipher formed the groundwork for modern cryptographic
                techniques.
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              backgroundColor: "#1B1A55",
              color: "#fff",
              borderRadius: "8px",
              boxShadow: "0 0 8px rgba(0,127,255,0.3)",
              transition: "box-shadow 0.3s ease, transform 0.3s ease",
              "&:hover": {
                transform: "scale(1.03)",
                boxShadow: "0 0 12px 6px rgba(0,191,255,0.5)",
              },
              width: "500px",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: 4,
              gap: 4,
            }}
          >
            <Typography
              variant="h4"
              sx={{
                fontFamily: "Outfit, sans-serif",
                marginBottom: 2,
                margin: "0 auto",
                padding: "0 16px",
                textAlign: "justify",
                fontWeight: "bold",
                textAlign: "center",
                textShadow: ` 0 0 5px #1B1A55,
                                0 0 10px #1B1A55,
                                0 0 20px #0ff,
                                0 0 40px #0ff
                              `,
              }}
            >
              How does it work?
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontFamily: "Outfit, sans-serif",
                fontWeight: 600,
                marginBottom: 4,
                maxWidth: "800px",
                margin: "0 auto",
                padding: "0 16px",
                textAlign: "justify",
              }}
            >
              The Caesar cipher is a simple encryption technique that was used
              by Julius Caesar to send secret messages to his allies. It works
              by shifting the letters in the plaintext message by a certain
              number of positions, known as the "shift" or "key". The Caesar
              Cipher technique is one of the earliest and simplest methods of
              encryption techniques. It's simply a type of substitution cipher,
              i.e., each letter of a given text is replaced by a letter with a
              fixed number of positions down the alphabet. For example with a
              shift of 1, A would be replaced by B, B would become C, and so on.
            </Typography>
          </Box>
        </Box>
        <Box sx={{ marginBottom: 4 }}>
          <Chart />
        </Box>
      </Box>
      <Box
        component="footer"
        sx={{
          background: "linear-gradient(135deg, #0D1117, #0B1A2C)",
          color: "white",
          textAlign: "center",
          py: 2,
          mt: 4,
        }}
      >
        <Typography variant="body2" sx={{ fontFamily: "Outfit, sans-serif" }}>
          &copy; 2025 DRGS — Developed by DRGS. All rights reserved.
        </Typography>
        <Typography variant="caption" sx={{ fontFamily: "Outfit, sans-serif" }}>
          Powered by React & Material UI
        </Typography>
        <Typography
          variant="caption"
          sx={{ padding: 2, fontFamily: "Outfit, sans-serif" }}
        >
          July 2025
        </Typography>
        <Box
          sx={{
            display: "flex",
            flexDirection: "center",
            justifyContent: "center",
            gap: 2,
          }}
        >
          <a
            href="https://www.linkedin.com/in/dragos-ilies-5ab77a336/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconButton color="primary">
              <LinkedInIcon />
            </IconButton>
          </a>
          <a
            href="https://github.com/Drag0sss"
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconButton color="primary">
              <GitHubIcon />
            </IconButton>
          </a>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;
