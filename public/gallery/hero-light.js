// Optional photograph transition. The underlying responsive image remains in place.
export function installHeroLight(hero, motion) {
  if (motion.matches || !matchMedia("(hover: hover) and (pointer: fine)").matches || navigator.connection?.saveData) return;
  const picture = hero.querySelector("img");
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl || !picture.complete || !picture.naturalWidth) return;
  const program = gl.createProgram();
  const sources = [
    [gl.VERTEX_SHADER, "attribute vec2 p; varying vec2 uv; void main(){uv=(p+1.0)*0.5;gl_Position=vec4(p,0.0,1.0);}"],
    [gl.FRAGMENT_SHADER, `precision mediump float;
      varying vec2 uv;
      uniform sampler2D photograph;
      uniform vec2 pointer;
      uniform vec2 crop;
      void main() {
        vec2 center = uv - pointer;
        float mask = exp(-14.0 * dot(center,center));
        vec2 distortion = center * sin(length(center)*25.0) * 0.017 * mask;
        vec2 sampleUV = (uv - vec2(0.59,0.5)) * crop + vec2(0.59,0.5);
        vec3 photo = texture2D(photograph, sampleUV + distortion).rgb;
        gl_FragColor = vec4(photo * vec3(1.1,1.03,0.93), mask * 0.68);
      }`],
  ];
  for (const [type, source] of sources) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return;
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  const pointer = gl.getUniformLocation(program, "pointer");
  const crop = gl.getUniformLocation(program, "crop");
  canvas.className = "hero-light";
  canvas.setAttribute("aria-hidden", "true");
  canvas.hidden = true;
  hero.prepend(canvas);
  canvas.addEventListener("webglcontextlost", () => canvas.remove());
  motion.addEventListener("change", () => { canvas.hidden = true; });
  let frame = 0;
  hero.addEventListener("pointermove", (event) => {
    if (motion.matches || gl.isContextLost()) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const rect = hero.getBoundingClientRect();
      const width = Math.min(920, Math.ceil(rect.width));
      const height = Math.ceil(width * rect.height / rect.width);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      const ratio = picture.naturalWidth / picture.naturalHeight / (rect.width / rect.height);
      gl.uniform2f(crop, Math.min(1, 1 / ratio), Math.min(1, ratio));
      gl.uniform2f(pointer, (event.clientX - rect.left) / rect.width, 1 - (event.clientY - rect.top) / rect.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      canvas.hidden = false;
    });
  }, { passive: true });
  hero.addEventListener("pointerleave", () => {
    cancelAnimationFrame(frame);
    canvas.hidden = true;
  });
}
