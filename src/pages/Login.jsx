function Login() {
    // ... existing code ...
    const params = new URLSearchParams(window.location.search);
    const verified = params.get('verified');
    const message = verified === '1' ? 'Email berhasil terverifikasi. Silakan login.' : null;

    // Tampilkan notifikasi bila verified=1
    return (
        <>
            {message && <div className="alert alert-success">{message}</div>}
            {/* ... existing code ... */}
        </>
    );
    // ... existing code ...
}