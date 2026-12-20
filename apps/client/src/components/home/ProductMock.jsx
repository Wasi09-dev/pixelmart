// CSS mock thumbnail for a product (mini browser window art from the design).


const iconSymbols = ["◆", "●", "▲", "■", "✦", "♥", "⬣", "✚"];

export default function ProductMock({ type, colorA, colorB }) {
  const style = { "--a": colorA, "--b": colorB };

  // Small window dots shown on most mock types
  const dots = (
    <div className="flex gap-[5px]">
      <i className="h-2 w-2 rounded-full bg-[#ff5a36]" />
      <i className="h-2 w-2 rounded-full bg-amber" />
      <i className="h-2 w-2 rounded-full bg-green" />
    </div>
  );

  let content;
  if (type === "dashboard") {
    content = (
      <>
        {dots}
        <div className="flex gap-2">
          {[
            ["Revenue", "$48.2k"],
            ["Orders", "1,284"],
            ["Users", "9,410"],
          ].map(([label, value]) => (
            <div key={label} className="flex-1 rounded-[9px] bg-[#f0f1f7] p-[9px]">
              <small className="block text-[9px] font-bold uppercase tracking-[0.05em] text-[#7a7f95]">{label}</small>
              <b className="block text-[15px] leading-[1.1] text-[#141527]">{value}</b>
            </div>
          ))}
        </div>
        <div className="flex flex-1 items-end gap-1.5 pt-1.5">
          {[38, 62, 48, 80, 58, 95, 72].map((h, i) => (
            <i
              key={i}
              style={{ height: `${h}%`, background: i % 2 === 0 ? colorA : colorB }}
              className="flex-1 rounded-t-[5px] opacity-90"
            />
          ))}
        </div>
      </>
    );
  } else if (type === "landing") {
    content = (
      <>
        {dots}
        <div className="h-[15px] w-[72%] rounded-[3px] bg-[#23263d]" />
        <div className="h-[15px] w-[52%] rounded-[3px] bg-[#23263d]" />
        <div className="h-[9px] w-[84%] rounded-full bg-[#e8eaf2]" />
        <div className="h-[9px] w-[64%] rounded-full bg-[#e8eaf2]" />
        <div className="flex gap-2">
          <span style={{ background: colorA }} className="h-[26px] w-[92px] flex-none rounded-md" />
          <span className="h-[26px] w-[92px] flex-none rounded-md bg-[#e8eaf2]" />
        </div>
      </>
    );
  } else if (type === "icons") {
    const cols = [colorA, colorB, "#141527", "#f5a400", "#00a878", "#ff5a36", "#1b6bff", "#5a3df0"];
    content = (
      <div className="grid flex-1 grid-cols-4 content-center gap-[9px]">
        {cols.map((c, i) => (
          <i
            key={i}
            style={{ background: c }}
            className="grid aspect-square place-items-center rounded-[11px] text-[15px] font-extrabold not-italic text-white"
          >
            {iconSymbols[i]}
          </i>
        ))}
      </div>
    );
  } else if (type === "ebook") {
    return (
      <div style={style} className="absolute inset-0 bg-[linear-gradient(140deg,var(--a),var(--b))] p-4">
        <div className="flex h-full flex-col justify-end gap-[7px] rounded-[10px] bg-[linear-gradient(160deg,#141527,#2b2e4d)] p-4 text-white shadow-[0_14px_30px_rgba(0,0,0,0.3)]">
          <small className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-lime">PixelMart Press</small>
          <b className="text-[19px] leading-[1.2]">
            Design
            <br />
            Systems
          </b>
          <span className="h-[9px] w-[54px] rounded-full bg-lime" />
        </div>
      </div>
    );
  } else if (type === "slides") {
    content = (
      <div className="grid h-full grid-cols-[1.4fr_1fr] gap-[9px]">
        <div className="flex flex-col justify-center gap-[7px] rounded-[11px] bg-white p-[13px] shadow-[0_10px_24px_rgba(0,0,0,0.2)]">
          <div className="h-[13px] w-[80%] rounded-[3px] bg-[#23263d]" />
          <div className="h-[9px] w-[62%] rounded-full bg-[#e8eaf2]" />
          <span style={{ background: colorA }} className="h-[22px] w-[70px] rounded-md" />
        </div>
        <div className="flex items-end gap-1.5 rounded-[11px] bg-[#141527] p-[13px] shadow-[0_10px_24px_rgba(0,0,0,0.2)]">
          {[45, 75, 100].map((h, i) => (
            <i key={i} style={{ height: `${h}%`, background: i % 2 === 0 ? colorA : colorB }} className="flex-1 rounded-t-[5px]" />
          ))}
        </div>
      </div>
    );
  } else if (type === "mobile") {
    content = (
      <div className="mx-auto h-full w-[104px] rounded-[20px] bg-[#141527] p-[9px] shadow-[0_16px_34px_rgba(0,0,0,0.35)]">
        <div className="flex h-full flex-col gap-[7px] rounded-[13px] bg-white p-[11px]">
          <small className="text-[9px] font-extrabold text-[#7a7f95]">BALANCE</small>
          <b className="text-[17px] text-[#141527]">$12,480</b>
          <div className="flex flex-1 items-end gap-1.5">
            {[40, 70, 55, 92].map((h, i) => (
              <i key={i} style={{ height: `${h}%`, background: i % 2 === 0 ? colorA : colorB }} className="flex-1 rounded-t" />
            ))}
          </div>
          <span style={{ background: colorA }} className="block h-6 rounded-[7px]" />
        </div>
      </div>
    );
  } else {
    // code
    content = (
      <div className="h-full overflow-hidden rounded-xl bg-[#141527] p-[14px] font-mono text-[11px] leading-[1.9] text-[#a6abc0]">
        <span className="text-lime">export</span> <span className="text-[#8ab6ff]">auth</span> = betterAuth({"{"}
        <br />
        &nbsp;&nbsp;database: mongodbAdapter(db),
        <br />
        &nbsp;&nbsp;emailAndPassword: {"{"} enabled: <span className="text-[#ff8a6b]">true</span> {"}"},
        <br />
        &nbsp;&nbsp;role: <span className="text-[#ff8a6b]">&quot;buyer&quot;</span> <span className="text-[#6f7594]">// default</span>
        <br />
        {"}"})
      </div>
    );
  }

  return (
    <div style={style} className="absolute inset-0 bg-[linear-gradient(140deg,var(--a),var(--b))] p-4">
      <div className="flex h-full flex-col gap-2 overflow-hidden rounded-xl bg-white/95 p-3 shadow-[0_14px_30px_rgba(0,0,0,0.22)]">
        {content}
      </div>
    </div>
  );
}
