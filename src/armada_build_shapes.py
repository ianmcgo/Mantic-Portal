KEY = [('i', 'Island'), ('s', 'Sandbank'), ('r', 'Rocks'), ('h', 'Harbour')]


def shape(f):
    k = f[0]
    if k == 'i':
        r = f[3] / 2
        return f'<rect x="{f[1]-r:.1f}" y="{f[2]-r:.1f}" width="{2*r:.1f}" height="{2*r:.1f}" rx="{r*0.45:.1f}" fill="#7d8a2e" stroke="#3b3a1c" stroke-width=".35"/>'
    if k == 's':
        return f'<ellipse cx="{f[1]}" cy="{f[2]}" rx="2.4" ry="0.95" transform="rotate({f[3]} {f[1]} {f[2]})" fill="#f2df3a" stroke="#6b5d10" stroke-width=".3"/>'
    if k == 'r':
        return f'<circle cx="{f[1]}" cy="{f[2]}" r="0.85" fill="#b9bcc0" stroke="#30343a" stroke-width=".3"/>'
    if k == 'h':
        return f'<rect x="{f[1]-3}" y="{f[2]-1.2}" width="6" height="2.4" fill="#8d8f93" stroke="#30343a" stroke-width=".3"/><rect x="{f[1]-1}" y="{f[2]-2.6}" width="2" height="1.6" fill="#30343a"/>'
    return ''
