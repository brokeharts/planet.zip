use capybara::emulator::{Machine, StepResult}; use std::io::Write; 
fn main() { let a: Vec<String> = std::env::args().collect(); let mut m = Machine::new(); m.device_key = std::env::var("KEY").ok().and_then(|k| u32::from_str_radix(&k, 16).ok()); let _ = m.load_firmware_file(&a[1]).unwrap(); std::fs::write(&a[2], &m.bus.pram.data).unwrap(); }
