import { Link, useLocation } from 'react-router-dom';
import { Button, Container, Row, Col } from 'react-bootstrap';

const ThankYouScreen = () => {
  const location = useLocation();
  const orderId = location?.state?.orderId;

  return (
    <Container className='py-5'>
      <Row className='justify-content-center text-center'>
        <Col md={8} lg={6}>
          <div style={{
            padding: '2rem',
            borderRadius: '12px',
            background: '#ffffff',
            boxShadow: '0 10px 30px rgba(0,0,0,0.08)'
          }}>
            <h1 style={{ fontWeight: 800, marginBottom: '0.75rem' }}>Thank you!</h1>
            <p style={{ fontSize: '1.05rem', marginBottom: '1.25rem' }}>
              Your order has been placed successfully.
            </p>
            {orderId && (
              <p style={{ marginBottom: '1.5rem' }}>
                Order ID: <strong>{orderId}</strong>
              </p>
            )}
            <div className='d-flex gap-2 justify-content-center flex-wrap'>
              {orderId && (
                <Button as={Link} to={`/order/${orderId}`} variant='primary'>
                  View Order
                </Button>
              )}
              <Button as={Link} to='/' variant='light'>
                Continue Shopping
              </Button>
            </div>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default ThankYouScreen;


