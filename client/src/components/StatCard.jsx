function StatCard({ title, value, icon, description }) {
    return (
        <div className="stat-card">
            <div className="d-flex justify-content-between align-items-center">
                <div>
                    <p>{title}</p>
                    <h3>{value}</h3>
                    <small className="text-muted">{description}</small>
                </div>

                <div className="orange-icon">
                    <i className={`bi ${icon} fs-4`}></i>
                </div>
            </div>
        </div>
    );
}

export default StatCard;