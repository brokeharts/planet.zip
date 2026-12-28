// para ROM SCRIPT OUTDIR MAXSTEPS : regular Paradise ROMs. SCRIPT "step:KEYS,..."
use capybara::emulator::{Machine, StepResult};
use std::io::Write;
extern "C" { fn fork() -> i32; fn waitpid(p: i32, s: *mut i32, o: i32) -> i32; fn dup2(a: i32, b: i32) -> i32; }
fn main() {
    let a: Vec<String> = std::env::args().collect(); let (rom, script, mut out, mut max) = (&a[1], &a[2], a[3].clone(), a[4].parse::<u64>().unwrap());
    std::fs::create_dir_all(&out).unwrap(); let from: u64 = std::env::var("FROM").ok().and_then(|x| x.parse().ok()).unwrap_or(0); let every: u64 = std::env::var("EVERY").ok().and_then(|x| x.parse().ok()).unwrap_or(500_000);
    let mut ev: Vec<(u64, String)> = script.split(',').filter(|x| x.contains(':')).map(|e| { let (s, k) = e.split_once(':').unwrap(); (s.parse().unwrap(), k.to_string()) }).collect();
    let mut m = Machine::new(); m.device_key = std::env::var("KEY").ok().and_then(|k| u32::from_str_radix(&k, 16).ok()); let rep = m.load_firmware_file(rom).unwrap(); println!("{rep:x?}");
    let mut n = 0u64; let mut held = String::new(); let mut last = Vec::<u16>::new(); let mut shot = 0; let mut spin = 0; let mut boots = 0;
    let forkat: u64 = std::env::var("FORKAT").ok().and_then(|x| x.parse().ok()).unwrap_or(u64::MAX); let mut child = false;
    let cover = std::env::var("COVER").is_ok(); let cov_from: u64 = std::env::var("COVER").ok().and_then(|x| x.parse().ok()).unwrap_or(0); let mut seen = vec![0u8; 0x54000];
    let watch: Option<u32> = std::env::var("WATCH").ok().and_then(|x| u32::from_str_radix(&x, 16).ok()); let mut wv = 0u32;
    while n < max {
        if n == forkat && !child && a.len() > 5 { let mut pids = vec![];
            for f in &a[5..] { let pid = unsafe { fork() }; if pid == 0 { child = true; let (nm, sc) = f.split_once('=').unwrap(); let (len, sc) = sc.split_once('@').unwrap(); max = n + len.parse::<u64>().unwrap() * 1_000_000; out = format!("{out}_{nm}"); std::fs::create_dir_all(&out).unwrap(); let fd = std::fs::File::create(format!("{out}.log")).unwrap(); unsafe { dup2(std::os::fd::AsRawFd::as_raw_fd(&fd), 1); } std::mem::forget(fd); shot = 0; last.clear();
                ev = sc.split(',').filter(|x| x.contains(':')).map(|e| { let (s, k) = e.split_once(':').unwrap(); (n + (s.parse::<f64>().unwrap() * 1e6) as u64, k.to_string()) }).collect(); break } pids.push(pid); }
            if !child { for p in pids { let mut st = 0; unsafe { waitpid(p, &mut st, 0); } } return } }
        while !ev.is_empty() && ev[0].0 <= n { let (_, k) = ev.remove(0); if k.starts_with('!') { let (a, v) = k[1..].split_once('=').unwrap(); let (a, v) = (u32::from_str_radix(a, 16).unwrap(), u32::from_str_radix(v, 16).unwrap()); println!("{n:>12} POKE {a:x}={v:x} was {:x}", m.bus.read_u8(a, &mut m.periph, &m.cpu.nvic)); m.bus.write_u8(a, v as u8, &mut m.periph, &mut m.cpu.nvic); continue }
            if k.starts_with('=') { let mut v = Vec::new(); for a in (0x1800_0000u32..0x1804_0000).step_by(4) { v.extend_from_slice(&m.bus.read_u32(a, &mut m.periph, &m.cpu.nvic).to_le_bytes()); } std::fs::write(format!("{out}/ram_{}.bin", &k[1..]), &v).unwrap(); continue }
            if k.starts_with('?') { let a = u32::from_str_radix(&k[1..], 16).unwrap(); println!("{n:>12} PEEK {a:x} = {:x}", m.bus.read_u32(a, &mut m.periph, &m.cpu.nvic)); continue }
            if k.starts_with('<') || k.starts_with('>') { let (p, q) = if k.starts_with('>') { (0x20, 0x21) } else { (0x21, 0x20) }; let c: u64 = k[1..].parse().unwrap_or(1); let g = 400_000u64; let mut t = n; let mut add = vec![]; for _ in 0..c { add.push((t, format!("${p}"))); add.push((t + g, format!("${q}"))); add.push((t + 2 * g, format!("#{p}"))); add.push((t + 3 * g, format!("#{q}"))); t += 4 * g; } ev.extend(add); ev.sort_by_key(|x| x.0); continue }
            if k.starts_with('$') { m.appuyer(k[1..].parse().unwrap()); continue } if k.starts_with('#') { m.relacher(k[1..].parse().unwrap()); continue }
            println!("{n:>12} USER {k}");
            for (c, id) in [('A', 0x09u8), ('B', 0x0b), ('C', 0x0a), ('K', 0x08)] { if k.contains(c) { if !held.contains(c) { m.appuyer(id.into()) } } else if held.contains(c) { m.relacher(id.into()) } } held = k; }
        let pc = m.cpu.regs.pc & !1;
        if pc == 0x1006_7214 { let sp = m.cpu.regs.msp; let mut t = String::new(); for k in 0..160u32 { let v = m.bus.read_u32(sp + 4 * k, &mut m.periph, &m.cpu.nvic); if v & 1 == 1 && v >= 0x1000_0000 && v < 0x100f_0000 { t += &format!(" {v:x}"); } } println!("{n:>12} !!! ASSERT lr {:#x} stack{t}", m.cpu.regs.lr); }
        if cover && child && n >= cov_from && n < cov_from + 40_000_000 { let k = (pc.wrapping_sub(0x1000_0000) >> 1) as usize; if k < seen.len() { seen[k] = seen[k].saturating_add(1) } }
        match m.step() { StepResult::Ok(_) => {}, StepResult::Undefined(op) => { println!("{n:>12} !!! unknown instruction {op:#x} at {pc:#x}"); break } _ => { println!("{n:>12} !!! halt at {pc:#x}"); break } }
        if m.cpu.regs.pc & !1 == pc { spin += 1 } else { spin = 0 }
        if spin == 20000 { boots += 1; println!("{n:>12} waits for restart at {pc:#x}"); if boots > 4 { break } m.reset(); spin = 0; }
        if (child || n >= from) && n % every == 0 && shot < 2000 && m.periph.display.vram != last { last = m.periph.display.vram.clone(); let mut f = std::fs::File::create(format!("{out}/{shot:04}_{:06}k.raw", n / 1000)).unwrap(); for p in &last { f.write_all(&p.to_le_bytes()).unwrap() } shot += 1; }
        if let Some(w) = watch { let v = m.bus.read_u32(w, &mut m.periph, &m.cpu.nvic); if v != wv { let sp = m.cpu.regs.get_sp(); let mut t = String::new(); for k in 0..200u32 { let v = m.bus.read_u32(sp + 4 * k, &mut m.periph, &m.cpu.nvic); if v & 1 == 1 && v >= 0x1000_0000 && v < 0x100f_0000 { t += &format!(" {v:x}"); } } println!("   stack{t}"); println!("{n:>12} WATCH {w:x}: {wv:x} -> {v:x} pc {pc:#x} lr {:#x}", m.cpu.regs.lr); wv = v } }
        n += 1;
    }
    println!("{n} end pc {:#x} shots {shot} vram {}", m.cpu.regs.pc, last.len());
    if cover && child { std::fs::write(format!("{out}/cover.bin"), &seen).unwrap(); }
    std::fs::write(format!("{out}/chip_after.bin"), &m.bus.flash.data).unwrap();
}
