import document from './JobsRemoteKits.json';

export function JobsRemoteKitsDemo() {
  return (
    <iframe
      title="JobsRemoteKits"
      srcDoc={document.html}
      sandbox="allow-scripts"
      style={{ flex: 1, width: '100%', border: 0 }}
    />
  );
}
