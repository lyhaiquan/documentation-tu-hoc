# source file nay de co cong cu giai nen trong duong dan
export HT=$HOME/ht-p8; export G=$HT/goc; L=/usr/lib/x86_64-linux-gnu
export PATH=$PATH:$G/usr/bin; export LD_LIBRARY_PATH=$G$L
export KBUILD_BUILD_USER=hocvien KBUILD_BUILD_HOST=may-ao
export CPATH=$G/usr/include LIBRARY_PATH=$G$L
export HC="HOSTCFLAGS=-I$G/usr/include" HL="HOSTLDFLAGS=-L$G$L -Wl,-rpath,$G$L"
export SRC=$HT/nguon/linux-6.6.87
export QEMU_MODULE_DIR=$G$L/qemu
