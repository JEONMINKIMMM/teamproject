import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { testData } from "./testData";

// HD 폰트 로딩 (public 폴더에서)
const loadHDFont = () => {
  if (typeof document === "undefined") return;

  const fontStyle = document.createElement("style");
  fontStyle.textContent = `
    @font-face {
      font-family: 'HD';
      src: url('/fonts/HD-Light.ttf') format('truetype');
      font-weight: 300;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'HD';
      src: url('/fonts/HD-Medium.ttf') format('truetype');
      font-weight: 500;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'HD';
      src: url('/fonts/HD-Bold.ttf') format('truetype');
      font-weight: 700;
      font-style: normal;
      font-display: swap;
    }
  `;

  if (!document.getElementById("hd-font-style")) {
    fontStyle.id = "hd-font-style";
    document.head.appendChild(fontStyle);
  }
};

loadHDFont();

// 글로벌 스타일 추가 (흰색 border 제거 + 반응형)
if (typeof document !== "undefined") {
  const globalStyle = document.createElement("style");
  globalStyle.textContent = `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow-x: hidden;
    }
    body {
      background: #003087;
    }
    #root {
      margin: 0;
      padding: 0;
    }
    
    /* 반응형 스타일 */
    @media (max-width: 768px) {
      /* 모바일: 로고 크기 축소 */
      .responsive-logo-left {
        width: 120px !important;
        max-width: 35vw !important;
      }
      .responsive-logo-right {
        width: 140px !important;
        max-width: 40vw !important;
      }
      
      /* 모바일: 메인 텍스트 크기 조정 */
      .main-title-small {
        font-size: 18px !important;
      }
      .main-title-large {
        font-size: 38px !important;
      }
      .main-title-medium {
        font-size: 34px !important;
      }
      .main-subtitle {
        font-size: 18px !important;
      }
      .main-description {
        font-size: 13px !important;
      }
      
      /* 모바일: 버튼 크기 조정 */
      .main-button {
        padding: 16px 60px !important;
        font-size: 20px !important;
      }
      
      /* 모바일: 질문 박스 크기 */
      .question-box {
        max-width: 95% !important;
        padding: 24px 18px !important;
      }
    }
    
    @media (min-width: 769px) {
      /* 데스크톱: 질문 박스 크기 증가 */
      .question-box {
        max-width: 600px !important;
        padding: 40px 32px !important;
      }
      
      /* 데스크톱: 로고 크기 */
      .responsive-logo-left {
        width: 180px !important;
      }
      .responsive-logo-right {
        width: 200px !important;
      }
    }
  `;
  if (!document.getElementById("global-reset-style")) {
    globalStyle.id = "global-reset-style";
    document.head.appendChild(globalStyle);
  }
}

// 로고 컴포넌트
const LogoPlaceholder = ({ position }: { position: string }) => (
  <img
    className={
      position === "left" ? "responsive-logo-left" : "responsive-logo-right"
    }
    src={position === "left" ? "/logos/hhi.png" : "/logos/emd.png"}
    alt={
      position === "left"
        ? "HD Hyundai Heavy Industries"
        : "Eco Mobility Dynamics"
    }
    style={{
      width: position === "left" ? "180px" : "200px",
      height: "auto",
      objectFit: "contain",
    }}
  />
);

// 3D 버블 말풍선 컴포넌트
const SpeechBubble = ({ text }: { text: string }) => (
  <motion.div
    initial={{ scale: 0, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
    style={{
      position: "absolute",
      top: "12px",
      right: "16px",
      background: "linear-gradient(145deg, #00FF00 0%, #00DD00 100%)",
      padding: "10px 18px",
      borderRadius: "18px",
      boxShadow: `
        0 8px 16px rgba(0, 255, 0, 0.12),
        0 3px 6px rgba(0, 0, 0, 0.08),
        inset 0 1px 3px rgba(255, 255, 255, 0.5),
        inset 0 -2px 5px rgba(0, 0, 0, 0.1)
      `,
      fontFamily: "'HD', sans-serif",
      fontWeight: "700",
      fontSize: "15px",
      color: "#003087",
      zIndex: 10,
    }}
  >
    {text}
    <div
      style={{
        position: "absolute",
        bottom: "-7px",
        right: "26px",
        width: 0,
        height: 0,
        borderLeft: "10px solid transparent",
        borderRight: "10px solid transparent",
        borderTop: "10px solid #00DD00",
        filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.08))",
      }}
    />
  </motion.div>
);

export default function HHIEngineTest() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [showResult, setShowResult] = useState(false);
  const [started, setStarted] = useState(false);

  const handleAnswer = (scores: any) => {
    // restart 타입이면 바로 결과 화면으로
    if (scores.restart === 100.0) {
      const newAnswers = { restart: { total: 100.0 } };
      setAnswers(newAnswers);
      setShowResult(true);
      return;
    }

    const newAnswers: Record<string, any> = {};

    Object.entries(scores).forEach(([type, score]) => {
      if (!newAnswers[type]) {
        newAnswers[type] = { total: 0 };
      }
      newAnswers[type].total += score;
    });

    setAnswers(newAnswers);

    if (currentQuestion < testData.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResult(true);
    }
  };

  const getResult = () => {
    const types = Object.keys(answers);

    if (types.length === 0) return testData.results.marine_sales;

    // total 점수만으로 정렬 (높은 순)
    types.sort((a, b) => answers[b].total - answers[a].total);

    return testData.results[types[0] as keyof typeof testData.results];
  };

  const resetTest = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setShowResult(false);
    setStarted(false);
  };

  const progress = ((currentQuestion + 1) / testData.questions.length) * 100;

  // restart 타입 자동 재시작 로직 (컴포넌트 최상위에 배치!)
  React.useEffect(() => {
    if (showResult) {
      const result = getResult();
      if (result.type === "그럴 리 없습니다") {
        const timer = setTimeout(() => {
          resetTest();
        }, 3000);
        return () => clearTimeout(timer);
      }
    }
  }, [showResult]);

  if (!started) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(180deg, #003087 0%, #001f54 100%)",
          fontFamily:
            "'HD', -apple-system, BlinkMacSystemFont, system-ui, sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 20px",
            zIndex: 1000,
          }}
        >
          <LogoPlaceholder position="left" />
          <LogoPlaceholder position="right" />
        </div>

        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "100px 20px 20px",
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            style={{
              textAlign: "center",
              marginBottom: "60px",
            }}
          >
            <p
              style={{
                fontSize: "24px",
                color: "white",
                marginBottom: "12px",
                fontWeight: "700",
                letterSpacing: "0.5px",
                textShadow:
                  "0 0 20px rgba(255,255,255,0.5), 0 0 40px rgba(255,255,255,0.3)",
              }}
              className="main-title-small"
            >
              내가
            </p>
            <h1
              style={{
                fontSize: "48px",
                fontWeight: "700",
                color: "white",
                marginBottom: "12px",
                lineHeight: "1.2",
                letterSpacing: "-1px",
                textShadow:
                  "0 0 30px rgba(255,255,255,0.6), 0 0 60px rgba(255,255,255,0.4)",
              }}
              className="main-title-large"
            >
              H-int 8기
            </h1>
            <h1
              style={{
                fontSize: "44px",
                fontWeight: "700",
                color: "white",
                marginBottom: "12px",
                lineHeight: "1.2",
                textShadow:
                  "0 0 30px rgba(255,255,255,0.6), 0 0 60px rgba(255,255,255,0.4)",
              }}
              className="main-title-medium"
            >
              엔진기계사업부
            </h1>
            <p
              style={{
                fontSize: "24px",
                color: "white",
                marginBottom: "32px",
                fontWeight: "700",
                textShadow:
                  "0 0 20px rgba(255,255,255,0.5), 0 0 40px rgba(255,255,255,0.3)",
              }}
              className="main-subtitle"
            >
              였다면?
            </p>
            <p
              style={{
                fontSize: "15px",
                color: "rgba(255,255,255,0.85)",
                lineHeight: "1.6",
                fontWeight: "300",
                textShadow: "0 2px 8px rgba(0,0,0,0.3)",
              }}
              className="main-description"
            >
              11개의 질문으로 알아보는 나에게 맞는 사업부
            </p>
          </motion.div>

          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setStarted(true)}
            className="main-button"
            style={{
              background: "linear-gradient(135deg, #00FF00 0%, #00DD00 100%)",
              color: "#003087",
              border: "none",
              padding: "18px 80px",
              fontSize: "24px",
              fontWeight: "700",
              borderRadius: "20px",
              cursor: "pointer",
              boxShadow: `
                0 8px 32px rgba(0, 255, 0, 0.35),
                0 4px 16px rgba(0, 255, 0, 0.25),
                inset 0 2px 4px rgba(255, 255, 255, 0.5),
                0 0 60px rgba(0, 255, 0, 0.2)
              `,
              fontFamily: "'HD', sans-serif",
              letterSpacing: "2px",
            }}
          >
            TEST start
          </motion.button>
        </div>
      </div>
    );
  }

  if (showResult) {
    const result = getResult();

    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#003087",
          fontFamily:
            "'HD', -apple-system, BlinkMacSystemFont, system-ui, sans-serif",
        }}
      >
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 20px",
            zIndex: 1000,
          }}
        >
          <LogoPlaceholder position="left" />
          <LogoPlaceholder position="right" />
        </div>

        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "100px 20px 20px",
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            style={{
              background: "white",
              borderRadius: "20px",
              padding: "40px 28px",
              maxWidth: "440px",
              width: "90%",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              style={{
                fontSize: "80px",
                textAlign: "center",
                marginBottom: "20px",
              }}
            >
              {result.emoji}
            </motion.div>

            <h2
              style={{
                fontSize: "30px",
                fontWeight: "700",
                textAlign: "center",
                marginBottom: "12px",
                background: result.color,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              {result.type}
            </h2>

            <p
              style={{
                fontSize: "18px",
                color: "#262626",
                textAlign: "center",
                marginBottom: "40px",
                lineHeight: "1.6",
                fontWeight: "300",
              }}
            >
              {result.description}
            </p>

            <div style={{ marginBottom: "30px" }}>
              <h3
                style={{
                  fontSize: "20px",
                  fontWeight: "700",
                  marginBottom: "16px",
                  color: "#262626",
                }}
              >
                🎯 직무의 특징
              </h3>
              {result.traits.map((trait: string, index: number) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  style={{
                    padding: "12px 16px",
                    background: "#f8f9fa",
                    borderRadius: "8px",
                    marginBottom: "8px",
                    fontSize: "15px",
                    color: "#262626",
                    fontWeight: "300",
                  }}
                >
                  • {trait}
                </motion.div>
              ))}
            </div>

            {result.careers && result.careers.length > 0 && (
              <div style={{ marginBottom: "40px" }}>
                <h3
                  style={{
                    fontSize: "20px",
                    fontWeight: "700",
                    marginBottom: "16px",
                    color: "#262626",
                  }}
                >
                  💼 하는 일
                </h3>
                {result.careers.map((career: string, index: number) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    style={{
                      padding: "12px 16px",
                      background: "#f8f9fa",
                      borderRadius: "8px",
                      marginBottom: "8px",
                      fontSize: "15px",
                      color: "#262626",
                      fontWeight: "300",
                    }}
                  >
                    • {career}
                  </motion.div>
                ))}
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={resetTest}
              style={{
                background: result.color,
                color: "white",
                border: "none",
                padding: "16px 32px",
                fontSize: "16px",
                fontWeight: "700",
                borderRadius: "12px",
                cursor: "pointer",
                width: "100%",
                boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
                fontFamily: "'HD', sans-serif",
              }}
            >
              다시 테스트하기
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  const question = testData.questions[currentQuestion];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#003087",
        fontFamily:
          "'HD', -apple-system, BlinkMacSystemFont, system-ui, sans-serif",
      }}
    >
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 20px",
          zIndex: 1000,
          background: "rgba(0, 48, 135, 0.95)",
          backdropFilter: "blur(10px)",
        }}
      >
        <LogoPlaceholder position="left" />
        <LogoPlaceholder position="right" />
      </div>

      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "100px 20px 20px",
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="question-box"
          style={{
            background: "white",
            borderRadius: "20px",
            padding: "32px 24px",
            maxWidth: "440px",
            width: "90%",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            minHeight: "680px",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "8px",
              background: "#e9ecef",
              borderRadius: "4px",
              marginBottom: "24px",
              overflow: "hidden",
            }}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
              style={{
                height: "100%",
                background: "linear-gradient(135deg, #003087 0%, #002554 100%)",
                borderRadius: "4px",
              }}
            />
          </div>

          <div
            style={{
              fontSize: "14px",
              color: "#666666",
              marginBottom: "16px",
              fontWeight: "500",
            }}
          >
            질문 {currentQuestion + 1} / {testData.questions.length}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div
                style={{
                  position: "relative",
                  marginBottom: "12px",
                }}
              >
                <motion.img
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  src={`/images/${question.imageKey}.png`}
                  alt={question.engineModel}
                  style={{
                    width: "100%",
                    height: "auto",
                    borderRadius: "12px",
                    display: "block",
                  }}
                />

                <SpeechBubble text={question.engineModel} />
              </div>

              <p
                style={{
                  fontSize: "13px",
                  color: "#666666",
                  lineHeight: "1.5",
                  marginBottom: "20px",
                  fontWeight: "300",
                  textAlign: "left",
                }}
              >
                ▲ {question.imageCaption}
              </p>

              <h2
                style={{
                  fontSize: "22px",
                  fontWeight: "700",
                  marginBottom: "28px",
                  color: "#262626",
                  lineHeight: "1.4",
                  textAlign: "center",
                }}
              >
                {question.question}
              </h2>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                {question.options.map((option, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleAnswer(option.scores)}
                    style={{
                      background: "white",
                      border: "2px solid #e9ecef",
                      padding: "18px 20px",
                      fontSize: "15px",
                      borderRadius: "12px",
                      cursor: "pointer",
                      textAlign: "center",
                      transition: "all 0.2s",
                      color: "#262626",
                      fontWeight: "400",
                      lineHeight: "1.5",
                      fontFamily: "'HD', sans-serif",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "#003087";
                      e.currentTarget.style.background = "#f0f4ff";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "#e9ecef";
                      e.currentTarget.style.background = "white";
                    }}
                  >
                    {option.text}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
