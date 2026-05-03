export const values = [
  { type: 'Binary Input', index: 0, tag: 'CB52A.POS', name: 'Circuit Breaker Position', value: 'CLOSED', quality: 'ONLINE', source: 'StartupIntegrity' },
  { type: 'Binary Output Status', index: 0, tag: 'CB52A.CMD.FB', name: 'Close Command Feedback', value: 'TRUE', quality: 'ONLINE', source: 'CommandResponse' },
  { type: 'Analog Input', index: 12, tag: 'BAY01.IA', name: 'Phase A Current', value: '412.6 A', quality: 'ONLINE', source: 'PeriodicEventPoll' },
  { type: 'Analog Input', index: 13, tag: 'BAY01.IB', name: 'Phase B Current', value: '409.8 A', quality: 'ONLINE', source: 'PeriodicEventPoll' },
  { type: 'Analog Input', index: 14, tag: 'BAY01.IC', name: 'Phase C Current', value: '416.2 A', quality: 'ONLINE', source: 'PeriodicEventPoll' }
];

export const lifecycle = [
  { time: '10:22:14.106', stage: 'Command Prepared', detail: 'Operator prepared binary control for Binary Output 0.' },
  { time: '10:22:14.121', stage: 'Command Requested', detail: 'DirectOperate / LatchOn requested.' },
  { time: '10:22:14.168', stage: 'Command Accepted', detail: 'Outstation accepted control request.' },
  { time: '10:22:14.392', stage: 'Feedback Matched', detail: 'Binary output status changed to TRUE.' },
  { time: '10:22:14.396', stage: 'Transaction Completed', detail: 'Final verdict: Success.' }
];

export const soe = [
  { time: '10:22:14.392', sourceTs: '10:22:14.381', cls: 'Command', point: 'CB52A.CMD.FB', value: 'TRUE', quality: 'SynchronizedTime', reason: 'CommandResponse' },
  { time: '10:22:12.020', sourceTs: '10:22:12.001', cls: 'Binary', point: 'CB52A.POS', value: 'CLOSED', quality: 'SynchronizedTime', reason: 'PeriodicEventPoll' },
  { time: '10:22:09.510', sourceTs: 'Invalid', cls: 'Telemetry', point: 'BAY01.IA', value: '412.6 A', quality: 'InvalidTime', reason: 'ManualIntegrity' }
];

export const trace = [
  { time: '10:22:14.168', dir: 'TX/RX', level: 'TaskSuccess', text: 'Operate / DIRECT_OPERATE seq=41 completed' },
  { time: '10:22:13.997', dir: 'RX', level: 'Read', text: 'Class 1/2/3 event fragment received' },
  { time: '10:22:10.000', dir: 'TX', level: 'Poll', text: 'Periodic event poll requested' }
];
