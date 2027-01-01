#!/usr/bin/bash
# bat.sh containerd|kubelet|kube-proxy|tat <tên> : bật hoặc tắt một dịch vụ, log ở /var/log/<tên>.log
nen(){ setsid "$@" >>/var/log/$T.log 2>&1 </dev/null & }
T=$1; case $1 in
 containerd) nen containerd; for i in $(seq 40); do ctr version >/dev/null 2>&1 && break; sleep .5; done;;
 kubelet) nen kubelet --config=/var/lib/kubelet/kubelet-config.yaml --kubeconfig=/var/lib/kubelet/kubeconfig --hostname-override=$(cat /proc/sys/kernel/hostname) --v=2 $KUBELET_THEM;;
 kube-proxy) nen kube-proxy --config=/var/lib/kube-proxy/kube-proxy-config.yaml;;
 tat) pkill -x "$2" || pkill -f "^$2"; sleep 1;;
esac; exit 0
