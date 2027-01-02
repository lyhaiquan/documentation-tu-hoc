B=$(ls -d /usr/lib/postgresql/*/bin | tail -1); D=$HOME/.stripe-thu/pg
case $1 in
 len) mkdir -p $HOME/.stripe-thu; [ -d $D ] || $B/initdb -D $D -U thu -A trust >/dev/null; $B/pg_ctl -D $D -w -o "-p 55432 -c listen_addresses=127.0.0.1 -c unix_socket_directories=$HOME/.stripe-thu -c max_connections=150 -c shared_buffers=256MB" -l $HOME/.stripe-thu/log start | tail -1; $B/psql -h 127.0.0.1 -p 55432 -U thu postgres -Atc "select version()"; exec sleep 400;;
 xuong) $B/pg_ctl -D $D -m fast stop;;
esac
