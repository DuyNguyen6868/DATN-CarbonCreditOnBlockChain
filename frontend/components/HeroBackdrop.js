"use client";
import { useEffect, useRef, useState } from "react";
import heroPoster from "../assets/hero/hero-1.jpg";
import { Icon } from "./ui";

/** Kiểm tra điều kiện được phép tải video nền (tránh tải trên điện thoại, giảm chuyển động, tiết kiệm dữ liệu). */
function canLoadHeroVideo() {
  if (typeof window === "undefined") return false;
  if (!window.matchMedia("(min-width: 768px)").matches) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (navigator.connection?.saveData) return false;
  return true;
}

/**
 * Nền video thiên nhiên chỉ dùng cho đầu trang chủ.
 * - Hiện ảnh chờ ngay lập tức (alt=""), chỉ gắn nguồn video sau khi trang tải xong.
 * - Màn hình dưới 768px, prefers-reduced-motion hoặc saveData: chỉ dùng ảnh, không tải video.
 * - Lỗi tải hoặc trình duyệt chặn tự phát: giữ ảnh chờ, không hiện khung đen.
 */
export default function HeroBackdrop() {
  const videoRef = useRef(null);
  const [videoSrc, setVideoSrc] = useState("");
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let alive = true;
    const attach = () => {
      if (!alive || !canLoadHeroVideo()) return;
      // Khai báo URL tĩnh trong hàm chỉ chạy phía trình duyệt để bundler đóng gói đúng tệp.
      setVideoSrc((prev) => prev || new URL("../assets/hero/hero.mp4", import.meta.url).href);
    };

    if (document.readyState === "complete") {
      attach();
    } else {
      window.addEventListener("load", attach, { once: true });
    }

    const mqWidth = window.matchMedia("(min-width: 768px)");
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onPrefChange = () => {
      if (!canLoadHeroVideo()) {
        setVideoSrc("");
        setReady(false);
      } else if (document.readyState === "complete") {
        setVideoSrc((prev) => prev || new URL("../assets/hero/hero.mp4", import.meta.url).href);
      }
    };
    mqWidth.addEventListener?.("change", onPrefChange);
    mqMotion.addEventListener?.("change", onPrefChange);

    return () => {
      alive = false;
      window.removeEventListener("load", attach);
      mqWidth.removeEventListener?.("change", onPrefChange);
      mqMotion.removeEventListener?.("change", onPrefChange);
    };
  }, []);

  // Cố gắng phát video sau khi gắn src; nếu trình duyệt chặn tự phát thì giữ ảnh chờ.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !videoSrc || failed) return;
    v.muted = true;
    const p = v.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        setReady(false);
        setPaused(true);
      });
    }
  }, [videoSrc, failed]);

  function togglePlay() {
    const v = videoRef.current;
    if (!v || !videoSrc || failed) return;
    if (v.paused) {
      const p = v.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          setPaused(false);
          setReady(true);
        }).catch(() => {
          setPaused(true);
          setReady(false);
        });
      } else {
        setPaused(false);
        setReady(true);
      }
    } else {
      v.pause();
      setPaused(true);
    }
  }

  return (
    <div className="hero-media-wrap">
      <img
        src={heroPoster.src}
        alt=""
        className="hero-media hero-poster"
        decoding="async"
        fetchPriority="high"
      />
      {videoSrc && !failed && (
        <video
          ref={videoRef}
          className={`hero-media hero-video ${ready ? "is-ready" : ""}`}
          src={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          onCanPlay={() => {
            if (!videoRef.current?.paused) setReady(true);
          }}
          onPlaying={() => {
            setReady(true);
            setPaused(false);
          }}
          onPause={() => setPaused(true)}
          onError={() => {
            setFailed(true);
            setReady(false);
          }}
        />
      )}
      <div className="hero-scrim" aria-hidden="true" />
      {videoSrc && !failed && (ready || paused) && (
        <button
          type="button"
          className="hero-media-toggle"
          onClick={togglePlay}
          aria-label={paused ? "Phát video nền" : "Tạm dừng video nền"}
          aria-pressed={paused}
          title={paused ? "Phát video nền" : "Tạm dừng video nền"}
        >
          <Icon name={paused ? "play" : "pause"} size={14} />
          <span>{paused ? "Phát" : "Tạm dừng"}</span>
        </button>
      )}
    </div>
  );
}
