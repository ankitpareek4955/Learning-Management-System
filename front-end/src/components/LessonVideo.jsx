import React from "react";

/**
 * Extracts a YouTube video ID from watch, share, shorts, or embed URLs.
 */
function getYouTubeVideoId(url) {
  if (!url || typeof url !== "string") return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

const LessonVideo = ({ src, title }) => {
  const youtubeId = getYouTubeVideoId(src);

  if (youtubeId) {
    return (
      <div className="w-full md:w-[95%] max-w-[800px] aspect-video rounded-md overflow-hidden shadow-md bg-black">
        <iframe
          src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
          title={title || "Course Lesson Video"}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <video
      src={src}
      controls
      className="w-full md:w-[95%] h-auto max-w-[800px] rounded-md shadow-md"
    />
  );
};

export default LessonVideo;
