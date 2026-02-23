export const progressContainer = {
  background: "#eee",
  borderRadius: 10,
  overflow: "hidden",
  height: 20,
  position: "relative"
};

export const progressBar = (width, color) => ({
  width: `${width}%`,
  backgroundColor: color,
  height: "100%",
  transition: "width 0.5s"
});